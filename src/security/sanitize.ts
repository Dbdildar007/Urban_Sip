/** Input sanitisation & validation helpers. Pure functions, fully unit-tested. */

// Strip control chars, angle brackets and zero-width chars; collapse whitespace.
// eslint-disable-next-line no-control-regex
const UNSAFE_CHARS = /[\u0000-\u001F\u007F<>`\u200B-\u200F\u202A-\u202E]/g;

export const sanitizeText = (input: unknown, maxLength = 256): string => {
  if (typeof input !== 'string') {
    return '';
  }
  return input.replace(UNSAFE_CHARS, '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
};

export const sanitizeDigits = (input: unknown, maxLength = 15): string =>
  typeof input === 'string' ? input.replace(/\D/g, '').slice(0, maxLength) : '';

/** Indian mobile numbers: 10 digits starting 6-9, optional +91/91/0 prefix. */
export const normalizeIndianMobile = (input: unknown): string | null => {
  let digits = sanitizeDigits(input, 15);
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
};

export const isValidOtp = (input: unknown, length = 6): boolean =>
  typeof input === 'string' && new RegExp(`^\\d{${length}}$`).test(input);

export const maskPhone = (phone: string): string => {
  const d = sanitizeDigits(phone);
  return d.length < 4 ? '****' : `${'*'.repeat(d.length - 4)}${d.slice(-4)}`;
};

export const maskEmail = (email: string): string => {
  const [user, domain] = email.split('@');
  if (!user || !domain) {
    return '***';
  }
  return `${user[0]}***@${domain}`;
};

/** Only https is accepted outside local development. */
export const isSecureUrl = (url: string, allowLocalhost = false): boolean => {
  try {
    const match = /^([a-z][a-z0-9+.-]*):\/\/([^/?#:]+)/i.exec(url);
    if (!match) {
      return false;
    }
    const [, scheme, host] = match;
    if (scheme.toLowerCase() === 'https') {
      return true;
    }
    return (
      allowLocalhost &&
      scheme.toLowerCase() === 'http' &&
      ['localhost', '127.0.0.1', '10.0.2.2'].includes(host)
    );
  } catch {
    return false;
  }
};

/** Strips +91 / 91 / 0 prefixes from typed or pasted input and keeps at most 10 digits. */
export const toTenDigitMobile = (input: unknown): string => {
  let digits = sanitizeDigits(input, 13);
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length > 10 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
};

/** "9876543210" -> "98765 43210" */
export const formatIndianMobile = (digits: string): string =>
  digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;

/** "9876543210" -> "+919876543210" */
export const toE164 = (tenDigits: string): string => `+91${tenDigits}`;
