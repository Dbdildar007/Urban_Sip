import {useCallback, useEffect, useReducer, useRef} from 'react';
import {OTP_LIMITS, checkSend, recordSend} from '../security/otpSendGuard';
import {isValidOtp, normalizeIndianMobile, toE164, toTenDigitMobile} from '../security/sanitize';
import {AuthFlowError, makeAuthError, mapAuthError} from '../services/authErrors';
import {requestOtpSlot} from '../services/otpSlotService';
import {
  LoginOutcome,
  completeLogin,
  confirmOtp,
  ensureSignedOut,
  startPhoneVerification,
  subscribeToPhoneSignIn,
} from '../services/phoneAuth';

export type LoginStatus = 'idle' | 'sending' | 'verifying' | 'syncing';

export interface LoginState {
  step: 'phone' | 'otp';
  phone: string;
  otp: string;
  status: LoginStatus;
  error: AuthFlowError | null;
  verificationId: string | null;
  resendAvailableAt: number;
  sendsLeft: number | null;
  limitUntil: number | null;
  wrongAttempts: number;
  done: boolean;
}

export const initialLoginState: LoginState = {
  step: 'phone',
  phone: '',
  otp: '',
  status: 'idle',
  error: null,
  verificationId: null,
  resendAvailableAt: 0,
  sendsLeft: null,
  limitUntil: null,
  wrongAttempts: 0,
  done: false,
};

export type LoginAction =
  | {type: 'SET_PHONE'; phone: string}
  | {type: 'SET_OTP'; otp: string}
  | {type: 'SEND_START'}
  | {type: 'CODE_SENT'; verificationId: string; resendAvailableAt: number; sendsLeft: number | null}
  | {type: 'ERROR'; error: AuthFlowError; limitUntil?: number}
  | {type: 'VERIFY_START'}
  | {type: 'VERIFY_FAILED'; error: AuthFlowError}
  | {type: 'SYNC_START'}
  | {type: 'DONE'}
  | {type: 'CHANGE_NUMBER'};

export const loginReducer = (s: LoginState, a: LoginAction): LoginState => {
  switch (a.type) {
    case 'SET_PHONE':
      return {...s, phone: a.phone, error: null};
    case 'SET_OTP':
      return {...s, otp: a.otp, error: a.otp ? null : s.error};
    case 'SEND_START':
      return {...s, status: 'sending', error: null};
    case 'CODE_SENT':
      return {
        ...s,
        step: 'otp',
        status: 'idle',
        otp: '',
        error: null,
        verificationId: a.verificationId,
        resendAvailableAt: a.resendAvailableAt,
        sendsLeft: a.sendsLeft,
        wrongAttempts: 0,
      };
    case 'ERROR':
      return {...s, status: 'idle', error: a.error, limitUntil: a.limitUntil ?? s.limitUntil};
    case 'VERIFY_START':
      return {...s, status: 'verifying', error: null};
    case 'VERIFY_FAILED': {
      const wrong = a.error.kind === 'invalid_code' ? s.wrongAttempts + 1 : s.wrongAttempts;
      const exhausted = wrong >= OTP_LIMITS.maxVerifyAttempts;
      const expired = a.error.kind === 'code_expired';
      return {
        ...s,
        status: 'idle',
        otp: '',
        wrongAttempts: exhausted ? 0 : wrong,
        verificationId: exhausted || expired ? null : s.verificationId,
        error: exhausted ? makeAuthError('attempts_exceeded') : a.error,
      };
    }
    case 'SYNC_START':
      return {...s, status: 'syncing', error: null};
    case 'DONE':
      return {...s, status: 'idle', done: true};
    case 'CHANGE_NUMBER':
      return {...initialLoginState, phone: s.phone, limitUntil: s.limitUntil};
    default:
      return s;
  }
};

export interface UsePhoneOtpLoginOptions {
  onSuccess: (outcome: LoginOutcome) => void;
}

export const usePhoneOtpLogin = ({onSuccess}: UsePhoneOtpLoginOptions) => {
  const [state, dispatch] = useReducer(loginReducer, initialLoginState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const busy = useRef(false);
  const stopVerification = useRef<(() => void) | null>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const finishLogin = useCallback(async (user: Parameters<typeof completeLogin>[0]) => {
    dispatch({type: 'SYNC_START'});
    try {
      const outcome = await completeLogin(user);
      dispatch({type: 'DONE'});
      onSuccessRef.current(outcome);
    } catch (e) {
      dispatch({type: 'VERIFY_FAILED', error: mapAuthError(e)});
    }
  }, []);

  const setPhone = useCallback(
    (raw: string) => dispatch({type: 'SET_PHONE', phone: toTenDigitMobile(raw)}),
    [],
  );
  const setOtp = useCallback((otp: string) => dispatch({type: 'SET_OTP', otp}), []);

  const sendOtp = useCallback(async (isResend = false) => {
    if (busy.current) {
      return;
    }
    const digits = normalizeIndianMobile(stateRef.current.phone);
    if (!digits) {
      dispatch({type: 'ERROR', error: makeAuthError('invalid_phone')});
      return;
    }
    const e164 = toE164(digits);
    busy.current = true;
    dispatch({type: 'SEND_START'});
    try {
      const local = await checkSend(digits);
      if (!local.allowed) {
        const limit = local.reason === 'LIMIT';
        dispatch({
          type: 'ERROR',
          error: limit
            ? makeAuthError('rate_limited')
            : makeAuthError('unknown', 'COOLDOWN', 'Please wait before requesting another OTP.'),
          limitUntil: limit ? Date.now() + local.retryAfterMs : undefined,
        });
        busy.current = false;
        return;
      }
      const slot = await requestOtpSlot(e164);
      if (!slot.allowed) {
        const limit = slot.reason !== 'cooldown' && slot.reason !== 'invalid_phone';
        dispatch({
          type: 'ERROR',
          error:
            slot.reason === 'invalid_phone'
              ? makeAuthError('invalid_phone')
              : limit
              ? makeAuthError('rate_limited')
              : makeAuthError('unknown', 'COOLDOWN', 'Please wait before requesting another OTP.'),
          limitUntil: limit ? Date.now() + slot.retryAfterSeconds * 1000 : undefined,
        });
        busy.current = false;
        return;
      }
      await recordSend(digits);
      await ensureSignedOut();
      const sendsLeft =
        slot.remaining === null ? local.remaining : Math.min(local.remaining, slot.remaining);
      stopVerification.current?.();
      stopVerification.current = startPhoneVerification(
        e164,
        {
          onCodeSent: verificationId => {
            busy.current = false;
            dispatch({
              type: 'CODE_SENT',
              verificationId,
              resendAvailableAt: Date.now() + OTP_LIMITS.cooldownMs,
              sendsLeft,
            });
          },
          onAutoVerified: ({code}) => {
            if (code) {
              dispatch({type: 'SET_OTP', otp: code});
            }
          },
          onTimeout: () => undefined,
          onError: error => {
            busy.current = false;
            dispatch({type: 'ERROR', error});
          },
        },
        isResend,
      );
    } catch (e) {
      busy.current = false;
      dispatch({type: 'ERROR', error: mapAuthError(e)});
    }
  }, []);

  const verify = useCallback(
    async (code: string) => {
      const {verificationId} = stateRef.current;
      if (busy.current) {
        return;
      }
      if (!isValidOtp(code)) {
        dispatch({type: 'ERROR', error: makeAuthError('invalid_code')});
        return;
      }
      if (!verificationId) {
        dispatch({type: 'ERROR', error: makeAuthError('code_expired')});
        return;
      }
      busy.current = true;
      dispatch({type: 'VERIFY_START'});
      try {
        const credential = await confirmOtp(verificationId, code);
        await finishLogin(credential.user);
      } catch (e) {
        dispatch({type: 'VERIFY_FAILED', error: mapAuthError(e)});
      } finally {
        busy.current = false;
      }
    },
    [finishLogin],
  );

  // (15) Auto-verify as soon as all 6 digits are present: typed, pasted, autofilled or SMS-retrieved.
  useEffect(() => {
    if (state.step === 'otp' && state.status === 'idle' && !state.done && state.otp.length === 6) {
      verify(state.otp);
    }
  }, [state.step, state.status, state.done, state.otp, verify]);

  // Android instant verification signs in without a typed code.
  useEffect(() => {
    if (state.step !== 'otp') {
      return;
    }
    const digits = normalizeIndianMobile(stateRef.current.phone);
    if (!digits) {
      return;
    }
    return subscribeToPhoneSignIn(toE164(digits), user => {
      if (!busy.current) {
        busy.current = true;
        finishLogin(user).finally(() => {
          busy.current = false;
        });
      }
    });
  }, [state.step, finishLogin]);

  useEffect(
    () => () => {
      stopVerification.current?.();
    },
    [],
  );

  const changeNumber = useCallback(() => {
    stopVerification.current?.();
    busy.current = false;
    dispatch({type: 'CHANGE_NUMBER'});
  }, []);

  return {state, setPhone, setOtp, sendOtp, resend: () => sendOtp(true), verify, changeNumber};
};
