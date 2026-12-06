import {Platform} from 'react-native';
import {requestHint} from 'react-native-otp-verify';
import {normalizeIndianMobile} from '../security/sanitize';

/**
 * Android: shows Google's "choose a phone number" sheet (device SIM numbers).
 * iOS has no equivalent API; the keyboard's QuickType bar offers the number via
 * textContentType="telephoneNumber" instead. Cancel/unsupported -> null (manual entry).
 */
export const requestPhoneHint = async (): Promise<string | null> => {
  if (Platform.OS !== 'android') {
    return null;
  }
  try {
    return normalizeIndianMobile(await requestHint());
  } catch {
    return null;
  }
};
