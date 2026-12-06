/** Maps raw Firebase / network failures to friendly, actionable messages. */
export type AuthErrorKind =
  | 'invalid_phone'
  | 'network'
  | 'rate_limited'
  | 'quota'
  | 'invalid_code'
  | 'code_expired'
  | 'attempts_exceeded'
  | 'blocked'
  | 'app_check'
  | 'cancelled'
  | 'unknown';

export interface AuthFlowError {
  kind: AuthErrorKind;
  code: string;
  message: string;
  retryable: boolean;
}

const MESSAGES: Record<AuthErrorKind, string> = {
  invalid_phone: 'Please enter a valid 10-digit mobile number.',
  network: 'No internet connection. Check your network and try again.',
  rate_limited: 'Too many attempts. Please try again after 1 hour.',
  quota: 'We can’t send more codes right now. Please try again later.',
  invalid_code: 'That code doesn’t match. Please check and try again.',
  code_expired: 'This code has expired. Please request a new OTP.',
  attempts_exceeded: 'Too many incorrect attempts. Please request a new OTP.',
  blocked: 'This account can’t be used right now. Please contact support.',
  app_check: 'We couldn’t verify this device. Update the app and try again.',
  cancelled: 'Sign-in was cancelled.',
  unknown: 'Something went wrong. Please try again.',
};

const CODE_TO_KIND: Record<string, AuthErrorKind> = {
  'auth/invalid-phone-number': 'invalid_phone',
  'auth/missing-phone-number': 'invalid_phone',
  'auth/network-request-failed': 'network',
  'auth/too-many-requests': 'rate_limited',
  'auth/quota-exceeded': 'quota',
  'auth/invalid-verification-code': 'invalid_code',
  'auth/missing-verification-code': 'invalid_code',
  'auth/code-expired': 'code_expired',
  'auth/session-expired': 'code_expired',
  'auth/invalid-verification-id': 'code_expired',
  'auth/user-disabled': 'blocked',
  'auth/app-not-authorized': 'app_check',
  'auth/captcha-check-failed': 'app_check',
  'auth/missing-client-identifier': 'app_check',
  'auth/missing-app-credential': 'app_check',
  'auth/invalid-app-credential': 'app_check',
};

const RETRYABLE: AuthErrorKind[] = ['network', 'unknown', 'invalid_code', 'invalid_phone'];

export const makeAuthError = (
  kind: AuthErrorKind,
  code: string = kind,
  message?: string,
): AuthFlowError => ({
  kind,
  code,
  message: message ?? MESSAGES[kind],
  retryable: RETRYABLE.includes(kind),
});

export const mapAuthError = (error: unknown): AuthFlowError => {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as {code: unknown}).code)
      : '';
  const message =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as {message: unknown}).message)
      : '';
  if (CODE_TO_KIND[code]) {
    return makeAuthError(CODE_TO_KIND[code], code);
  }
  if (code === 'ACCOUNT_BLOCKED') {
    return makeAuthError('blocked', code);
  }
  if (/network|timeout|offline|failed to fetch/i.test(message)) {
    return makeAuthError('network', code || 'network');
  }
  return makeAuthError('unknown', code || 'unknown');
};
