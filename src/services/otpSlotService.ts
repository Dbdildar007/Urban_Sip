import {logger} from '../security/logger';
import {getSupabase} from './supabase';

export type SlotResult =
  | {allowed: true; remaining: number | null}
  | {
      allowed: false;
      reason: 'limit' | 'cooldown' | 'ip_limit' | 'invalid_phone';
      retryAfterSeconds: number;
    };

/**
 * Server-side OTP quota (3 per phone per rolling hour + per-IP cap), enforced
 * atomically in Postgres. Fails OPEN on infrastructure errors because the
 * on-device guard and Firebase's own throttling still apply.
 */
export const requestOtpSlot = async (e164: string): Promise<SlotResult> => {
  const supabase = getSupabase();
  if (!supabase) {
    return {allowed: true, remaining: null};
  }
  try {
    const {data, error} = await supabase.rpc('request_otp_slot', {p_phone: e164});
    if (error || !data) {
      logger.warn('request_otp_slot unavailable', {code: error?.code});
      return {allowed: true, remaining: null};
    }
    if (data.allowed) {
      return {allowed: true, remaining: typeof data.remaining === 'number' ? data.remaining : null};
    }
    return {
      allowed: false,
      reason: data.reason ?? 'limit',
      retryAfterSeconds: Number(data.retry_after_seconds ?? 3600),
    };
  } catch {
    logger.warn('request_otp_slot threw');
    return {allowed: true, remaining: null};
  }
};
