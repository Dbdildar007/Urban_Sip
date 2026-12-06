import {Platform} from 'react-native';
import {version as appVersion} from '../../package.json';
import {SecureKeys, secureGet, secureSet} from '../security/secureStorage';

const randomId = (): string =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

/** Stable per-install id (kept in Keychain) for device management & push targeting. */
export const getDeviceId = async (): Promise<string> => {
  const existing = await secureGet(SecureKeys.deviceId);
  if (existing) {
    return existing;
  }
  const id = randomId();
  await secureSet(SecureKeys.deviceId, id);
  return id;
};

export interface DevicePayload {
  deviceId: string;
  platform: 'ios' | 'android';
  osVersion: string;
  appVersion: string;
}

export const getDevicePayload = async (): Promise<DevicePayload> => ({
  deviceId: await getDeviceId(),
  platform: Platform.OS === 'ios' ? 'ios' : 'android',
  osVersion: String(Platform.Version),
  appVersion,
});
