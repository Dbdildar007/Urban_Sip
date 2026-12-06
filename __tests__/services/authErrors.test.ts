import {makeAuthError, mapAuthError} from '../../src/services/authErrors';

describe('mapAuthError', () => {
  it.each([
    ['auth/invalid-phone-number', 'invalid_phone'],
    ['auth/network-request-failed', 'network'],
    ['auth/too-many-requests', 'rate_limited'],
    ['auth/quota-exceeded', 'quota'],
    ['auth/invalid-verification-code', 'invalid_code'],
    ['auth/code-expired', 'code_expired'],
    ['auth/session-expired', 'code_expired'],
    ['auth/user-disabled', 'blocked'],
    ['auth/captcha-check-failed', 'app_check'],
    ['ACCOUNT_BLOCKED', 'blocked'],
  ])('%s -> %s', (code, kind) => {
    expect(mapAuthError({code}).kind).toBe(kind);
  });

  it('detects network-ish messages and falls back to unknown', () => {
    expect(mapAuthError(new Error('Network request failed')).kind).toBe('network');
    expect(mapAuthError({code: 'auth/weird'}).kind).toBe('unknown');
    expect(mapAuthError(null).kind).toBe('unknown');
    expect(mapAuthError('x').retryable).toBe(true);
  });

  it('flags retryability and allows custom messages', () => {
    expect(makeAuthError('rate_limited').retryable).toBe(false);
    expect(makeAuthError('unknown', 'X', 'custom').message).toBe('custom');
  });
});
