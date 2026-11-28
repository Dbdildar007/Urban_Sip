import * as Keychain from 'react-native-keychain';
import {SecureKeys, secureGet, secureRemove, secureSet} from '../../src/security/secureStorage';

describe('secureStorage (Keychain/Keystore)', () => {
  it('stores, reads and removes values through the keychain', async () => {
    expect(await secureSet(SecureKeys.accessToken, 'tok')).toBe(true);
    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      SecureKeys.accessToken,
      'tok',
      expect.objectContaining({accessible: 'WhenUnlockedThisDeviceOnly'}),
    );
    expect(await secureGet(SecureKeys.accessToken)).toBe('tok');
    await secureRemove(SecureKeys.accessToken);
    expect(await secureGet(SecureKeys.accessToken)).toBeNull();
  });

  it('fails safe when the keychain throws', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    (Keychain.setGenericPassword as jest.Mock).mockRejectedValueOnce(new Error('boom'));
    (Keychain.getGenericPassword as jest.Mock).mockRejectedValueOnce(new Error('boom'));
    (Keychain.resetGenericPassword as jest.Mock).mockRejectedValueOnce(new Error('boom'));
    expect(await secureSet('k', 'v')).toBe(false);
    expect(await secureGet('k')).toBeNull();
    await expect(secureRemove('k')).resolves.toBeUndefined();
  });
});
