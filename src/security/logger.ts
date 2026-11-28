import {AppConfigInstance} from '../config/env';

const PHONE = /(?<!\d)(\+?\d[\d\s-]{8,}\d)(?!\d)/g;
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const BEARER = /(bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi;
const SECRET_KEYS = /(token|secret|password|otp|authorization|pin)/i;

/** Redacts PII and credentials from any string before it reaches a log sink. */
export const maskPII = (value: string): string =>
  value
    .replace(BEARER, '$1[REDACTED]')
    .replace(EMAIL, '[EMAIL]')
    .replace(
      PHONE,
      m =>
        `${'*'.repeat(Math.max(m.replace(/\D/g, '').length - 4, 0))}${m
          .replace(/\D/g, '')
          .slice(-4)}`,
    );

export const redact = (input: unknown, depth = 0): unknown => {
  if (typeof input === 'string') {
    return maskPII(input);
  }
  if (input === null || typeof input !== 'object' || depth > 4) {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map(v => redact(v, depth + 1));
  }
  return Object.fromEntries(
    Object.entries(input as Record<string, unknown>).map(([k, v]) => [
      k,
      SECRET_KEYS.test(k) ? '[REDACTED]' : redact(v, depth + 1),
    ]),
  );
};

type Level = 'debug' | 'info' | 'warn' | 'error';

const emit = (level: Level, message: string, meta?: unknown): void => {
  // Production builds never print debug/info output.
  if (AppConfigInstance.isProduction && (level === 'debug' || level === 'info')) {
    return;
  }
  const safeMessage = maskPII(message);
  const safeMeta = meta === undefined ? undefined : redact(meta);
  // eslint-disable-next-line no-console
  const sink = console[level] ?? console.log;
  if (safeMeta === undefined) {
    sink(`[UrbanSip] ${safeMessage}`);
  } else {
    sink(`[UrbanSip] ${safeMessage}`, safeMeta);
  }
};

export const logger = {
  debug: (m: string, meta?: unknown) => emit('debug', m, meta),
  info: (m: string, meta?: unknown) => emit('info', m, meta),
  warn: (m: string, meta?: unknown) => emit('warn', m, meta),
  error: (m: string, meta?: unknown) => emit('error', m, meta),
};
