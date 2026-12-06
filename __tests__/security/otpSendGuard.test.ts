import {OTP_LIMITS, checkSend, evaluateSends, recordSend} from '../../src/security/otpSendGuard';
import {SecureKeys, secureRemove, secureSet} from '../../src/security/secureStorage';

const H = OTP_LIMITS.windowMs;

describe('evaluateSends', () => {
  it('allows the first send', () => {
    expect(evaluateSends([], 1000)).toEqual({allowed: true, remaining: 2});
  });
  it('enforces the 30s cooldown', () => {
    const r = evaluateSends([1000], 10_000);
    expect(r).toMatchObject({allowed: false, reason: 'COOLDOWN', retryAfterMs: 21_000});
  });
  it('allows after cooldown and reports remaining', () => {
    expect(evaluateSends([0], 31_000)).toEqual({allowed: true, remaining: 1});
    expect(evaluateSends([0, 40_000], 80_000)).toEqual({allowed: true, remaining: 0});
  });
  it('blocks the 4th send inside one hour and says when to retry', () => {
    const r = evaluateSends([0, 40_000, 80_000], 120_000);
    expect(r).toMatchObject({allowed: false, reason: 'LIMIT', retryAfterMs: H - 120_000});
  });
  it('frees quota once old sends leave the window', () => {
    expect(evaluateSends([0, 40_000, 80_000], H + 1).allowed).toBe(true);
  });
});

describe('persisted guard', () => {
  beforeEach(() => secureRemove(SecureKeys.otpSendHistory));

  it('tracks sends per phone in secure storage', async () => {
    const t = 5_000_000;
    expect((await checkSend('9876543210', t)).allowed).toBe(true);
    await recordSend('9876543210', t);
    await recordSend('9876543210', t + 40_000);
    await recordSend('9876543210', t + 80_000);
    expect(await checkSend('9876543210', t + 120_000)).toMatchObject({
      allowed: false,
      reason: 'LIMIT',
    });
    expect((await checkSend('9123456780', t + 120_000)).allowed).toBe(true);
  });

  it('survives corrupt storage and prunes expired entries', async () => {
    await secureSet(SecureKeys.otpSendHistory, '{not json');
    expect((await checkSend('9876543210')).allowed).toBe(true);
    await secureSet(
      SecureKeys.otpSendHistory,
      JSON.stringify({'9876543210': [1], '9000000000': 'bad'}),
    );
    expect((await checkSend('9876543210', 10 * H)).allowed).toBe(true);
  });
});
