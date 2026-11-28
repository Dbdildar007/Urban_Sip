import {createOtpRateLimiter} from '../../src/security/otpRateLimiter';

const setup = () => {
  let t = 1_000_000;
  const limiter = createOtpRateLimiter({now: () => t});
  return {limiter, advance: (ms: number) => (t += ms)};
};

describe('otp rate limiter', () => {
  it('allows the first send and enforces resend cooldown', () => {
    const {limiter, advance} = setup();
    expect(limiter.canSend()).toEqual({allowed: true});
    limiter.recordSend();
    const blocked = limiter.canSend();
    expect(blocked).toMatchObject({allowed: false, reason: 'COOLDOWN'});
    advance(31_000);
    expect(limiter.canSend()).toEqual({allowed: true});
  });

  it('limits sends per window', () => {
    const {limiter, advance} = setup();
    for (let i = 0; i < 3; i++) {
      limiter.recordSend();
      advance(31_000);
    }
    expect(limiter.canSend()).toMatchObject({allowed: false, reason: 'RATE_LIMITED'});
    advance(10 * 60 * 1000);
    expect(limiter.canSend()).toEqual({allowed: true});
  });

  it('requires an issued OTP and expires it', () => {
    const {limiter, advance} = setup();
    expect(limiter.canVerify()).toMatchObject({allowed: false, reason: 'NO_OTP'});
    limiter.recordSend();
    expect(limiter.canVerify()).toEqual({allowed: true});
    advance(5 * 60 * 1000 + 1);
    expect(limiter.canVerify()).toMatchObject({allowed: false, reason: 'EXPIRED'});
  });

  it('locks out after repeated failures then recovers', () => {
    const {limiter, advance} = setup();
    limiter.recordSend();
    for (let i = 0; i < 5; i++) {
      limiter.recordVerifyFailure();
    }
    expect(limiter.canVerify()).toMatchObject({allowed: false, reason: 'LOCKED'});
    advance(15 * 60 * 1000 + 1);
    limiter.recordSend();
    expect(limiter.canVerify()).toEqual({allowed: true});
  });

  it('reset clears all state', () => {
    const {limiter} = setup();
    limiter.recordSend();
    limiter.reset();
    expect(limiter.canVerify()).toMatchObject({reason: 'NO_OTP'});
    expect(limiter.canSend()).toEqual({allowed: true});
  });
});
