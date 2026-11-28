const mockInit = jest.fn().mockResolvedValue(undefined);
jest.mock('react-native-ssl-public-key-pinning', () => ({initializeSslPinning: mockInit}), {
  virtual: true,
});

const mockConfig = {
  enablePinning: true,
  sslPins: ['sha256/AAA=', 'sha256/BBB='],
  apiBaseUrl: 'https://api.example.com',
};
jest.mock('../../src/config/env', () => ({
  get AppConfigInstance() {
    return mockConfig;
  },
}));

import {initCertificatePinning} from '../../src/security/certificatePinning';

describe('initCertificatePinning', () => {
  beforeEach(() => {
    mockInit.mockClear();
    Object.assign(mockConfig, {enablePinning: true, sslPins: ['sha256/AAA=', 'sha256/BBB=']});
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  it('pins the API host with the configured hashes', async () => {
    expect(await initCertificatePinning()).toBe(true);
    expect(mockInit).toHaveBeenCalledWith({
      'api.example.com': {includeSubdomains: true, publicKeyHashes: ['AAA=', 'BBB=']},
    });
  });

  it('is a no-op when disabled', async () => {
    mockConfig.enablePinning = false;
    expect(await initCertificatePinning()).toBe(false);
    expect(mockInit).not.toHaveBeenCalled();
  });

  it('refuses to run without a backup pin', async () => {
    mockConfig.sslPins = ['sha256/AAA='];
    expect(await initCertificatePinning()).toBe(false);
  });

  it('fails soft when the native module throws', async () => {
    mockInit.mockRejectedValueOnce(new Error('native'));
    expect(await initCertificatePinning()).toBe(false);
  });
});
