import React from 'react';
import {Platform} from 'react-native';
import {act, fireEvent, screen, waitFor} from '@testing-library/react-native';
import {requestHint} from 'react-native-otp-verify';
import {MobileOtpLoginScreen} from '../../src/screens/auth/MobileOtpLoginScreen';
import {SecureKeys, secureGet, secureRemove} from '../../src/security/secureStorage';
import {OTP_LIMITS, recordSend} from '../../src/security/otpSendGuard';
import * as fb from '../../test-utils/firebaseMock';
import {renderWithProviders} from '../../test-utils/renderWithProviders';

const mockReset = jest.fn();
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({reset: mockReset, goBack: mockGoBack, canGoBack: () => true}),
}));

const mockRpc = jest.fn();
const mockInvoke = jest.fn();
jest.mock('../../src/services/supabase', () => ({
  getSupabase: () => ({
    rpc: (...a: unknown[]) => mockRpc(...a),
    functions: {invoke: (...a: unknown[]) => mockInvoke(...a)},
  }),
}));

jest.setTimeout(20000);

const PHONE = '9876543210';
const sync = {data: {profile: {id: 'u1'}, isNewUser: true}, error: null};

const enterPhone = async (digits = PHONE) => {
  await fireEvent.changeText(screen.getByTestId('phone-input'), digits);
};
const tapGetOtp = async () => {
  await fireEvent.press(screen.getByTestId('primary-cta'));
};
const codeSent = async (id = 'vid-1') => {
  await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalled());
  await act(async () => fb.emitSnapshot({state: 'sent', verificationId: id}));
  await screen.findByTestId('otp-step');
};
const toOtpStep = async () => {
  await renderWithProviders(<MobileOtpLoginScreen />);
  await enterPhone();
  await tapGetOtp();
  await codeSent();
};
const typeOtp = (code: string) => fireEvent.changeText(screen.getByTestId('otp-input-field'), code);

describe('MobileOtpLoginScreen', () => {
  beforeEach(async () => {
    // Short cooldown so resend flows run fast; hourly limit stays at the product value (3).
    (OTP_LIMITS as {cooldownMs: number}).cooldownMs = 50;
    fb.resetFirebaseMock();
    mockReset.mockClear();
    mockGoBack.mockClear();
    mockRpc.mockReset().mockResolvedValue({data: {allowed: true, remaining: 2}, error: null});
    mockInvoke.mockReset().mockResolvedValue(sync);
    (requestHint as jest.Mock).mockReset();
    await secureRemove(SecureKeys.otpSendHistory);
    await secureRemove(SecureKeys.accessToken);
    await secureRemove(SecureKeys.pendingProfileSync);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => {
    jest.restoreAllMocks();
    Platform.OS = 'ios';
  });

  describe('phone step', () => {
    it('shows brand header, +91 flag chip and a disabled Get OTP button', async () => {
      await renderWithProviders(<MobileOtpLoginScreen />);
      expect(screen.getByText('URBAN SIP')).toBeTruthy();
      expect(screen.queryByText(/paradise/i)).toBeNull();
      expect(screen.getByText('🇮🇳')).toBeTruthy();
      expect(screen.getByText('+91')).toBeTruthy();
      expect(screen.getByText('Get OTP')).toBeTruthy();
      expect(screen.getByTestId('primary-cta').props.accessibilityState.disabled).toBe(true);
      expect(screen.queryByTestId('otp-step')).toBeNull();
    });

    it('enables Get OTP only for a valid Indian mobile', async () => {
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone('12345');
      expect(screen.getByTestId('primary-cta').props.accessibilityState.disabled).toBe(true);
      await enterPhone('5876543210');
      expect(screen.getByTestId('primary-cta').props.accessibilityState.disabled).toBe(true);
      await enterPhone(PHONE);
      expect(screen.getByTestId('primary-cta').props.accessibilityState.disabled).toBe(false);
    });

    it('offers device phone numbers on first focus (Android) and fills the picked one', async () => {
      Platform.OS = 'android';
      (requestHint as jest.Mock).mockResolvedValue('+91 98765 43210');
      await renderWithProviders(<MobileOtpLoginScreen />);
      await fireEvent(screen.getByTestId('phone-input'), 'focus');
      await waitFor(() =>
        expect(screen.getByTestId('phone-input').props.value).toBe('98765 43210'),
      );
      expect(requestHint).toHaveBeenCalledTimes(1);
      await fireEvent(screen.getByTestId('phone-input'), 'focus');
      expect(requestHint).toHaveBeenCalledTimes(1);
    });

    it('falls back to manual entry when the hint is cancelled', async () => {
      Platform.OS = 'android';
      (requestHint as jest.Mock).mockRejectedValue(new Error('cancelled'));
      await renderWithProviders(<MobileOtpLoginScreen />);
      await fireEvent(screen.getByTestId('phone-input'), 'focus');
      await waitFor(() => expect(requestHint).toHaveBeenCalled());
      expect(screen.getByTestId('phone-input').props.value).toBe('');
    });

    it('goes back', async () => {
      await renderWithProviders(<MobileOtpLoginScreen />);
      await fireEvent.press(screen.getByTestId('back-button'));
      expect(mockGoBack).toHaveBeenCalled();
    });
  });

  describe('sending the OTP', () => {
    it('shows a loader, calls the server quota + Firebase with +91 number, then swaps to the OTP field', async () => {
      let release: (v: unknown) => void = () => undefined;
      mockRpc.mockReturnValue(new Promise(r => (release = r)));
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone();
      await tapGetOtp();
      expect(await screen.findByText('Sending OTP…')).toBeTruthy();
      await act(async () => release({data: {allowed: true, remaining: 2}, error: null}));

      await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalled());
      expect(mockRpc).toHaveBeenCalledWith('request_otp_slot', {p_phone: '+919876543210'});
      expect(fb.verifyPhoneNumber.mock.calls[0]).toEqual([
        expect.anything(),
        '+919876543210',
        60,
        false,
      ]);

      await act(async () => fb.emitSnapshot({state: 'sent'}));
      expect(await screen.findByTestId('otp-step')).toBeTruthy();
      expect(screen.queryByTestId('phone-step')).toBeNull();
      expect(screen.queryByTestId('glass-loader')).toBeNull();
      expect(screen.getByTestId('otp-sent-to').props.children).toContain('98765 43210');
      expect(screen.getByTestId('resend-timer')).toBeTruthy();
      expect(screen.getByTestId('resend-button').props.accessibilityState.disabled).toBe(true);
      expect(screen.getByText('Verify & Continue')).toBeTruthy();
    });

    it.each([
      ['auth/network-request-failed', 'No internet connection'],
      ['auth/invalid-phone-number', 'valid 10-digit'],
      ['auth/too-many-requests', 'after 1 hour'],
      ['auth/quota-exceeded', 'can’t send more codes'],
      ['auth/captcha-check-failed', 'verify this device'],
      ['auth/unknown-thing', 'Something went wrong'],
    ])('shows a friendly message for %s and stays on the phone step', async (code, text) => {
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone();
      await tapGetOtp();
      await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalled());
      await act(async () => fb.emitSnapshot({state: 'error', error: {code}}));
      expect(await screen.findByText(new RegExp(text))).toBeTruthy();
      expect(screen.getByTestId('phone-step')).toBeTruthy();
      expect(screen.queryByTestId('glass-loader')).toBeNull();
    });

    it('lets the user retry after a failure', async () => {
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone();
      await tapGetOtp();
      await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalledTimes(1));
      await act(async () =>
        fb.emitSnapshot({state: 'error', error: {code: 'auth/network-request-failed'}}),
      );
      await screen.findByRole('alert');
      await act(async () => {
        await new Promise(r => setTimeout(r, 80));
      });
      await tapGetOtp();
      await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalledTimes(2));
    });

    it('blocks when the server says the hourly limit is reached', async () => {
      mockRpc.mockResolvedValue({
        data: {allowed: false, reason: 'limit', retry_after_seconds: 1800},
        error: null,
      });
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone();
      await tapGetOtp();
      expect(await screen.findByText(/try again after 1 hour/)).toBeTruthy();
      expect(fb.verifyPhoneNumber).not.toHaveBeenCalled();
      expect(screen.getByTestId('primary-cta').props.accessibilityState.disabled).toBe(true);
    });

    it('blocks from persisted history (3 sends in the last hour) without calling Firebase', async () => {
      for (let i = 0; i < 3; i++) {
        await recordSend(PHONE, Date.now() - 5 * 60_000 + i * 40_000);
      }
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone();
      await tapGetOtp();
      expect(await screen.findByText(/limit of 3 OTPs/)).toBeTruthy();
      expect(mockRpc).not.toHaveBeenCalled();
      expect(fb.verifyPhoneNumber).not.toHaveBeenCalled();
    });

    it('shows a cooldown message for server-side cooldown', async () => {
      mockRpc.mockResolvedValue({
        data: {allowed: false, reason: 'cooldown', retry_after_seconds: 20},
        error: null,
      });
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone();
      await tapGetOtp();
      expect(await screen.findByText(/wait before requesting/)).toBeTruthy();
    });

    it('still sends when the quota service is unreachable (fail-open)', async () => {
      mockRpc.mockRejectedValue(new Error('offline'));
      await renderWithProviders(<MobileOtpLoginScreen />);
      await enterPhone();
      await tapGetOtp();
      await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalled());
    });
  });

  describe('verifying the OTP', () => {
    it('auto-verifies as soon as the 6th digit is entered (no button press) and signs the user in', async () => {
      await toOtpStep();
      await typeOtp('123456');
      await waitFor(() =>
        expect(mockReset).toHaveBeenCalledWith({index: 0, routes: [{name: 'MainTabs'}]}),
      );
      expect(fb.PhoneAuthProvider.credential).toHaveBeenCalledWith('vid-1', '123456');
      expect(mockInvoke).toHaveBeenCalledWith(
        'sync-user',
        expect.objectContaining({headers: {'x-firebase-token': 'firebase-id-token'}}),
      );
      expect(await secureGet(SecureKeys.accessToken)).toBe('firebase-id-token');
    });

    it('does not verify with fewer than 6 digits and keeps Verify disabled', async () => {
      await toOtpStep();
      await typeOtp('12345');
      expect(fb.signInWithCredential).not.toHaveBeenCalled();
      expect(screen.getByTestId('primary-cta').props.accessibilityState.disabled).toBe(true);
    });

    it('shows the verifying loader while Firebase confirms', async () => {
      await toOtpStep();
      let finish: (v: unknown) => void = () => undefined;
      fb.signInWithCredential.mockReturnValueOnce(new Promise(r => (finish = r)) as never);
      await typeOtp('123456');
      expect(await screen.findByText('Verifying OTP…')).toBeTruthy();
      await act(async () => finish({user: fb.makeUser()}));
      await waitFor(() => expect(mockReset).toHaveBeenCalled());
    });

    it('verifies via the Verify button too', async () => {
      await toOtpStep();
      fb.signInWithCredential.mockRejectedValueOnce({code: 'auth/invalid-verification-code'});
      await typeOtp('000000');
      await screen.findByText(/doesn’t match/);
      await typeOtp('123456');
      await waitFor(() => expect(mockReset).toHaveBeenCalled());
    });

    it('shows an error and clears the boxes on a wrong code', async () => {
      await toOtpStep();
      fb.signInWithCredential.mockRejectedValueOnce({code: 'auth/invalid-verification-code'});
      await typeOtp('111111');
      expect(await screen.findByText(/doesn’t match/)).toBeTruthy();
      expect(screen.getByTestId('otp-input-field').props.value).toBe('');
      expect(mockReset).not.toHaveBeenCalled();
    });

    it('forces a new OTP after 5 wrong attempts', async () => {
      await toOtpStep();
      for (let i = 0; i < 5; i++) {
        fb.signInWithCredential.mockRejectedValueOnce({code: 'auth/invalid-verification-code'});
        await typeOtp('111111');
        await waitFor(() => expect(screen.getByTestId('otp-input-field').props.value).toBe(''));
      }
      expect(await screen.findByText(/Too many incorrect attempts/)).toBeTruthy();
      await typeOtp('123456');
      expect(await screen.findByText(/expired/)).toBeTruthy();
      expect(fb.signInWithCredential).toHaveBeenCalledTimes(5);
    });

    it('tells the user when the code has expired', async () => {
      await toOtpStep();
      fb.signInWithCredential.mockRejectedValueOnce({code: 'auth/code-expired'});
      await typeOtp('123456');
      expect(await screen.findByText(/has expired/)).toBeTruthy();
    });

    it('shows a network error during verification and allows retry', async () => {
      await toOtpStep();
      fb.signInWithCredential.mockRejectedValueOnce({code: 'auth/network-request-failed'});
      await typeOtp('123456');
      expect(await screen.findByText(/No internet connection/)).toBeTruthy();
      await typeOtp('123456');
      await waitFor(() => expect(mockReset).toHaveBeenCalled());
    });

    it('auto-fills and verifies when Android auto-retrieves the SMS code', async () => {
      await toOtpStep();
      await act(async () =>
        fb.emitSnapshot({state: 'verified', verificationId: 'vid-1', code: '654321'}),
      );
      await waitFor(() =>
        expect(fb.PhoneAuthProvider.credential).toHaveBeenCalledWith('vid-1', '654321'),
      );
      await waitFor(() => expect(mockReset).toHaveBeenCalled());
    });

    it('signs in on Android instant verification without a typed code', async () => {
      await toOtpStep();
      await act(async () => fb.emitAuthUser(fb.makeUser()));
      await waitFor(() => expect(mockReset).toHaveBeenCalled());
      expect(fb.signInWithCredential).not.toHaveBeenCalled();
    });

    it('still enters the app when saving the profile fails (retry queued)', async () => {
      mockInvoke.mockResolvedValue({data: null, error: {context: {status: 500}}});
      await toOtpStep();
      await typeOtp('123456');
      await waitFor(() => expect(mockReset).toHaveBeenCalled(), {timeout: 8000});
      expect(await secureGet(SecureKeys.pendingProfileSync)).toBe('1');
    });

    it('rejects blocked accounts and stays on the page', async () => {
      mockInvoke.mockResolvedValue({data: null, error: {context: {status: 403}}});
      await toOtpStep();
      await typeOtp('123456');
      expect(await screen.findByText(/contact support/)).toBeTruthy();
      expect(mockReset).not.toHaveBeenCalled();
      expect(await secureGet(SecureKeys.accessToken)).toBeNull();
    });
  });

  describe('resend & change number', () => {
    it('enables Resend after the timer, sends a forced resend, and shows resends left', async () => {
      await toOtpStep();
      expect(screen.getByTestId('resends-left').props.children).toMatch(/2 resends left/);
      await waitFor(
        () =>
          expect(screen.getByTestId('resend-button').props.accessibilityState.disabled).toBe(false),
        {
          timeout: 4000,
        },
      );
      await fireEvent.press(screen.getByTestId('resend-button'));
      await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalledTimes(2));
      expect((fb.verifyPhoneNumber.mock.calls[1] as unknown[])[3]).toBe(true);
    });

    it('allows only 3 OTPs per hour then shows "try again after 1 hour"', async () => {
      await toOtpStep(); // send #1
      for (let n = 2; n <= 3; n++) {
        await waitFor(
          () =>
            expect(screen.getByTestId('resend-button').props.accessibilityState.disabled).toBe(
              false,
            ),
          {timeout: 4000},
        );
        await fireEvent.press(screen.getByTestId('resend-button'));
        await waitFor(() => expect(fb.verifyPhoneNumber).toHaveBeenCalledTimes(n));
        await act(async () => fb.emitSnapshot({state: 'sent', verificationId: `vid-${n}`}));
      }
      expect(await screen.findByText(/No resends left this hour/)).toBeTruthy();
      await waitFor(
        () =>
          expect(screen.getByTestId('resend-button').props.accessibilityState.disabled).toBe(false),
        {timeout: 4000},
      );
      await fireEvent.press(screen.getByTestId('resend-button')); // attempt #4
      expect(await screen.findByText(/limit of 3 OTPs for this number/)).toBeTruthy();
      expect(await screen.findByTestId('resend-limit')).toBeTruthy();
      expect(fb.verifyPhoneNumber).toHaveBeenCalledTimes(3);
    });

    it('Change number returns to the phone field and keeps the number', async () => {
      await toOtpStep();
      await fireEvent.press(screen.getByTestId('change-number'));
      expect(screen.getByTestId('phone-step')).toBeTruthy();
      expect(screen.queryByTestId('otp-step')).toBeNull();
      expect(screen.getByTestId('phone-input').props.value).toBe('98765 43210');
    });
  });
});
