import {API_BASE_URL, APP_ENV, ENABLE_PINNING, SSL_PINS} from '@env';

export type AppEnvironment = 'development' | 'staging' | 'production' | 'test';

export interface AppConfig {
  env: AppEnvironment;
  apiBaseUrl: string;
  enablePinning: boolean;
  sslPins: string[];
  isProduction: boolean;
}

const KNOWN_ENVS: string[] = ['development', 'staging', 'production', 'test'];

/** Values are injected at build time from .env.<APP_ENV>. Nothing secret lives in source. */
export const buildConfig = (raw: {
  APP_ENV?: string;
  API_BASE_URL?: string;
  ENABLE_PINNING?: string;
  SSL_PINS?: string;
}): AppConfig => {
  const env = (
    KNOWN_ENVS.includes(raw.APP_ENV ?? '') ? raw.APP_ENV : 'development'
  ) as AppEnvironment;
  return {
    env,
    apiBaseUrl: raw.API_BASE_URL ?? '',
    enablePinning: raw.ENABLE_PINNING === 'true',
    sslPins: (raw.SSL_PINS ?? '')
      .split(',')
      .map(p => p.trim())
      .filter(Boolean),
    isProduction: env === 'production',
  };
};

export const AppConfigInstance: AppConfig = buildConfig({
  APP_ENV,
  API_BASE_URL,
  ENABLE_PINNING,
  SSL_PINS,
});
