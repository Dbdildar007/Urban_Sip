import {
  API_BASE_URL,
  APP_ENV,
  ENABLE_PINNING,
  SSL_PINS,
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
} from '@env';

export type AppEnvironment = 'development' | 'staging' | 'production' | 'test';

export interface AppConfig {
  env: AppEnvironment;
  apiBaseUrl: string;
  enablePinning: boolean;
  sslPins: string[];
  isProduction: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

const KNOWN_ENVS: string[] = ['development', 'staging', 'production', 'test'];

/** Values are injected at build time from .env.<APP_ENV>. Nothing secret lives in source. */
export const buildConfig = (raw: {
  APP_ENV?: string;
  API_BASE_URL?: string;
  ENABLE_PINNING?: string;
  SSL_PINS?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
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
    supabaseUrl: raw.SUPABASE_URL ?? '',
    supabaseAnonKey: raw.SUPABASE_ANON_KEY ?? '',
  };
};

export const AppConfigInstance: AppConfig = buildConfig({
  APP_ENV,
  API_BASE_URL,
  ENABLE_PINNING,
  SSL_PINS,
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
});
