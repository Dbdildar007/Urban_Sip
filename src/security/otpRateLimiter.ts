/**
 * Client-side OTP guard rails (UX + defence in depth; the server is the
 * authority). Time is injectable so the logic is deterministic in tests.
 */
export interface OtpLimiterOptions {
  maxSendsPerWindow?: number;
  sendWindowMs?: number;
  resendCooldownMs?: number;
  otpExpiryMs?: number;
  maxVerifyAttempts?: number;
  lockoutMs?: number;
  now?: () => number;
}

export type SendDecision =
  | {allowed: true}
  | {allowed: false; reason: 'COOLDOWN' | 'RATE_LIMITED'; retryAfterMs: number};

export type VerifyDecision =
  | {allowed: true}
  | {allowed: false; reason: 'EXPIRED' | 'LOCKED' | 'NO_OTP'; retryAfterMs: number};

export const createOtpRateLimiter = (options: OtpLimiterOptions = {}) => {
  const {
    maxSendsPerWindow = 3,
    sendWindowMs = 10 * 60 * 1000,
    resendCooldownMs = 30 * 1000,
    otpExpiryMs = 5 * 60 * 1000,
    maxVerifyAttempts = 5,
    lockoutMs = 15 * 60 * 1000,
    now = Date.now,
  } = options;

  let sends: number[] = [];
  let issuedAt: number | null = null;
  let failedAttempts = 0;
  let lockedUntil = 0;

  const canSend = (): SendDecision => {
    const t = now();
    sends = sends.filter(s => t - s < sendWindowMs);
    const last = sends[sends.length - 1];
    if (last !== undefined && t - last < resendCooldownMs) {
      return {allowed: false, reason: 'COOLDOWN', retryAfterMs: resendCooldownMs - (t - last)};
    }
    if (sends.length >= maxSendsPerWindow) {
      return {allowed: false, reason: 'RATE_LIMITED', retryAfterMs: sendWindowMs - (t - sends[0])};
    }
    return {allowed: true};
  };

  const recordSend = (): void => {
    const t = now();
    sends.push(t);
    issuedAt = t;
    failedAttempts = 0;
  };

  const canVerify = (): VerifyDecision => {
    const t = now();
    if (t < lockedUntil) {
      return {allowed: false, reason: 'LOCKED', retryAfterMs: lockedUntil - t};
    }
    if (issuedAt === null) {
      return {allowed: false, reason: 'NO_OTP', retryAfterMs: 0};
    }
    if (t - issuedAt > otpExpiryMs) {
      return {allowed: false, reason: 'EXPIRED', retryAfterMs: 0};
    }
    return {allowed: true};
  };

  const recordVerifyFailure = (): void => {
    failedAttempts += 1;
    if (failedAttempts >= maxVerifyAttempts) {
      lockedUntil = now() + lockoutMs;
      failedAttempts = 0;
      issuedAt = null;
    }
  };

  const reset = (): void => {
    sends = [];
    issuedAt = null;
    failedAttempts = 0;
    lockedUntil = 0;
  };

  return {canSend, recordSend, canVerify, recordVerifyFailure, reset};
};

export type OtpRateLimiter = ReturnType<typeof createOtpRateLimiter>;
