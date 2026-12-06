import * as Keychain from 'react-native-keychain';
import {logger} from './logger';

/**
 * Encrypted storage backed by iOS Keychain / Android Keystore.
 * Tokens and session data must NEVER be written to AsyncStorage.
 */
const SERVICE_PREFIX = 'com.urbansip.secure.';

const options = (key: string): Keychain.SetOptions => ({
  service: `${SERVICE_PREFIX}${key}`,
  accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
});

export const secureSet = async (key: string, value: string): Promise<boolean> => {
  try {
    await Keychain.setGenericPassword(key, value, options(key));
    return true;
  } catch {
    logger.error('secureSet failed', {key});
    return false;
  }
};

export const secureGet = async (key: string): Promise<string | null> => {
  try {
    const result = await Keychain.getGenericPassword({service: `${SERVICE_PREFIX}${key}`});
    return result ? result.password : null;
  } catch {
    logger.error('secureGet failed', {key});
    return null;
  }
};

export const secureRemove = async (key: string): Promise<void> => {
  try {
    await Keychain.resetGenericPassword({service: `${SERVICE_PREFIX}${key}`});
  } catch {
    logger.error('secureRemove failed', {key});
  }
};

export const SecureKeys = {
  accessToken: 'access_token',
  refreshToken: 'refresh_token',
  guestMode: 'guest_mode',
  otpSendHistory: 'otp_send_history',
  deviceId: 'device_id',
  pendingProfileSync: 'pending_profile_sync',
} as const;
