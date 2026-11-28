import {AppConfigInstance} from '../config/env';
import {logger} from './logger';

/**
 * Certificate / public-key pinning hook.
 *
 * Pinning needs a native module. Recommended: `react-native-ssl-public-key-pinning`
 *   npm i react-native-ssl-public-key-pinning && cd ios && pod install
 * Put SHA-256 SPKI pins (at least 2: current + backup) in SSL_PINS of the
 * staging/production env files, comma-separated, e.g. "sha256/AAAA...=,sha256/BBBB...=".
 *
 * The module is loaded lazily, so the app still runs (unpinned) in
 * development or before the native module is installed.
 */
export const initCertificatePinning = async (): Promise<boolean> => {
  const {enablePinning, sslPins, apiBaseUrl} = AppConfigInstance;
  if (!enablePinning) {
    return false;
  }
  if (sslPins.length < 2) {
    logger.warn('Pinning enabled but fewer than 2 pins configured; skipping');
    return false;
  }
  try {
    const host = new URL(apiBaseUrl).hostname;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pinning = require('react-native-ssl-public-key-pinning');
    await pinning.initializeSslPinning({
      [host]: {
        includeSubdomains: true,
        publicKeyHashes: sslPins.map(p => p.replace(/^sha256\//, '')),
      },
    });
    return true;
  } catch {
    logger.warn('SSL pinning module unavailable');
    return false;
  }
};
