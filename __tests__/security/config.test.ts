import {buildConfig} from '../../src/config/env';

describe('buildConfig', () => {
  it('parses pins and flags', () => {
    const c = buildConfig({
      APP_ENV: 'production',
      API_BASE_URL: 'https://x.com',
      ENABLE_PINNING: 'true',
      SSL_PINS: 'a, b ,',
    });
    expect(c).toMatchObject({
      env: 'production',
      isProduction: true,
      enablePinning: true,
      sslPins: ['a', 'b'],
    });
  });
  it('falls back to development on unknown env', () => {
    expect(buildConfig({APP_ENV: 'weird'}).env).toBe('development');
    expect(buildConfig({}).apiBaseUrl).toBe('');
  });
});
