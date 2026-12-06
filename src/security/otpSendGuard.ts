import {SecureKeys, secureGet, secureSet} from './secureStorage';

/** Product rules for OTP abuse protection (also enforced server-side by request_otp_slot). */
export const OTP_LIMITS = {
  maxSendsPerWindow: 3,
  windowMs: 60 * 60 * 1000,
  cooldownMs: 30 * 1000,
  maxVerifyAttempts: 5,
} as const;

export type SendCheck =
  | {allowed: true; remaining: number}
  | {allowed: false; reason: 'COOLDOWN' | 'LIMIT'; retryAfterMs: number};

export const evaluateSends = (timestamps: number[], now: number): SendCheck => {
  const recent = timestamps.filter(t => now - t < OTP_LIMITS.windowMs).sort((a, b) => a - b);
  if (recent.length >= OTP_LIMITS.maxSendsPerWindow) {
    return {
      allowed: false,
      reason: 'LIMIT',
      retryAfterMs: recent[0] + OTP_LIMITS.windowMs - now,
    };
  }
  const last = recent[recent.length - 1];
  if (last !== undefined && now - last < OTP_LIMITS.cooldownMs) {
    return {allowed: false, reason: 'COOLDOWN', retryAfterMs: OTP_LIMITS.cooldownMs - (now - last)};
  }
  return {allowed: true, remaining: OTP_LIMITS.maxSendsPerWindow - recent.length - 1};
};

type History = Record<string, number[]>;

const load = async (now: number): Promise<History> => {
  const raw = await secureGet(SecureKeys.otpSendHistory);
  if (!raw) {
    return {};
  }
  try {
    const parsed = JSON.parse(raw) as History;
    const pruned: History = {};
    Object.entries(parsed).forEach(([phone, list]) => {
      const live = (Array.isArray(list) ? list : []).filter(
        t => typeof t === 'number' && now - t < OTP_LIMITS.windowMs,
      );
      if (live.length) {
        pruned[phone] = live;
      }
    });
    return pruned;
  } catch {
    return {};
  }
};

/** History lives in the Keychain/Keystore so killing/reinstalling-in-place can't trivially reset it. */
export const checkSend = async (phone: string, now = Date.now()): Promise<SendCheck> =>
  evaluateSends((await load(now))[phone] ?? [], now);

export const recordSend = async (phone: string, now = Date.now()): Promise<void> => {
  const history = await load(now);
  history[phone] = [...(history[phone] ?? []), now];
  await secureSet(SecureKeys.otpSendHistory, JSON.stringify(history));
};
