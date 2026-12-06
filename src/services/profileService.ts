import {logger} from '../security/logger';
import {SecureKeys, secureGet, secureRemove, secureSet} from '../security/secureStorage';
import {getDevicePayload} from './deviceInfo';
import {getSupabase} from './supabase';

export interface UserProfile {
  id: string;
  firebase_uid: string;
  phone_e164: string;
  full_name: string | null;
  email: string | null;
  loyalty_points: number;
  referral_code: string;
  status: 'active' | 'blocked' | 'deleted';
}

export interface SyncResult {
  profile: UserProfile;
  isNewUser: boolean;
}

export class ProfileSyncError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ProfileSyncError';
    this.status = status;
  }
}

/** Calls the `sync-user` Edge Function, which verifies the Firebase ID token server-side. */
export const syncUserProfile = async (idToken: string): Promise<SyncResult> => {
  const supabase = getSupabase();
  if (!supabase) {
    throw new ProfileSyncError(0, 'Supabase is not configured');
  }
  const device = await getDevicePayload();
  const {data, error} = await supabase.functions.invoke('sync-user', {
    headers: {'x-firebase-token': idToken},
    body: device,
  });
  if (error) {
    const status = (error as {context?: {status?: number}}).context?.status ?? 0;
    throw new ProfileSyncError(status, 'Profile sync failed');
  }
  return data as SyncResult;
};

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

/** Retries transient failures (network / 5xx) with backoff; never retries 4xx. */
export const syncWithRetry = async (
  idToken: string,
  attempts = 3,
  baseDelayMs = 600,
): Promise<SyncResult> => {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await syncUserProfile(idToken);
    } catch (e) {
      lastError = e;
      const status = e instanceof ProfileSyncError ? e.status : 0;
      if (status >= 400 && status < 500) {
        break;
      }
      if (i < attempts - 1) {
        await sleep(baseDelayMs * 2 ** i);
      }
    }
  }
  throw lastError;
};

export const markProfileSyncPending = (): Promise<boolean> =>
  secureSet(SecureKeys.pendingProfileSync, '1');

/** Called on app start: finishes a sync that failed right after login (e.g. offline). */
export const retryPendingProfileSync = async (
  getToken: () => Promise<string | null>,
): Promise<void> => {
  if ((await secureGet(SecureKeys.pendingProfileSync)) !== '1') {
    return;
  }
  try {
    const token = await getToken();
    if (!token) {
      return;
    }
    await syncUserProfile(token);
    await secureRemove(SecureKeys.pendingProfileSync);
  } catch {
    logger.warn('Pending profile sync still failing');
  }
};
