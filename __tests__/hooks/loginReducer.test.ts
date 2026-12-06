import {initialLoginState, loginReducer} from '../../src/hooks/usePhoneOtpLogin';
import {makeAuthError} from '../../src/services/authErrors';

const sent = loginReducer(initialLoginState, {
  type: 'CODE_SENT',
  verificationId: 'v',
  resendAvailableAt: 123,
  sendsLeft: 2,
});

describe('loginReducer', () => {
  it('moves to the OTP step on CODE_SENT', () => {
    expect(sent).toMatchObject({step: 'otp', verificationId: 'v', sendsLeft: 2, status: 'idle'});
  });

  it('clears the error when typing', () => {
    const err = loginReducer(sent, {type: 'ERROR', error: makeAuthError('unknown')});
    expect(loginReducer(err, {type: 'SET_PHONE', phone: '9'}).error).toBeNull();
    expect(loginReducer(err, {type: 'SET_OTP', otp: '1'}).error).toBeNull();
    expect(loginReducer(err, {type: 'SET_OTP', otp: ''}).error).not.toBeNull();
  });

  it('counts wrong codes and forces a new OTP after 5', () => {
    let s = sent;
    for (let i = 0; i < 4; i++) {
      s = loginReducer(s, {type: 'VERIFY_FAILED', error: makeAuthError('invalid_code')});
      expect(s.verificationId).toBe('v');
    }
    s = loginReducer(s, {type: 'VERIFY_FAILED', error: makeAuthError('invalid_code')});
    expect(s.error?.kind).toBe('attempts_exceeded');
    expect(s.verificationId).toBeNull();
  });

  it('drops the verification id when the code expired', () => {
    const s = loginReducer(sent, {type: 'VERIFY_FAILED', error: makeAuthError('code_expired')});
    expect(s.verificationId).toBeNull();
    expect(s.otp).toBe('');
  });

  it('CHANGE_NUMBER keeps the phone and the rate-limit window', () => {
    const limited = loginReducer(
      {...sent, phone: '9876543210'},
      {type: 'ERROR', error: makeAuthError('rate_limited'), limitUntil: 99},
    );
    const back = loginReducer(limited, {type: 'CHANGE_NUMBER'});
    expect(back).toMatchObject({step: 'phone', phone: '9876543210', limitUntil: 99, otp: ''});
  });

  it('tracks loading statuses and ignores unknown actions', () => {
    expect(loginReducer(sent, {type: 'SEND_START'}).status).toBe('sending');
    expect(loginReducer(sent, {type: 'VERIFY_START'}).status).toBe('verifying');
    expect(loginReducer(sent, {type: 'SYNC_START'}).status).toBe('syncing');
    expect(loginReducer(loginReducer(sent, {type: 'SYNC_START'}), {type: 'DONE'}).status).toBe(
      'idle',
    );
    expect(loginReducer(sent, {type: 'X'} as never)).toBe(sent);
  });
});
