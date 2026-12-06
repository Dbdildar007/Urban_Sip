import {
  isSecureUrl,
  isValidOtp,
  maskEmail,
  maskPhone,
  normalizeIndianMobile,
  sanitizeDigits,
  sanitizeText,
} from '../../src/security/sanitize';

describe('sanitizeText', () => {
  it('removes markup characters, control chars and extra whitespace', () => {
    expect(sanitizeText('  <script>alert(1)</script>\u0000  hi\n there ')).toBe(
      'scriptalert(1)/script hi there',
    );
  });
  it('enforces max length and non-string input', () => {
    expect(sanitizeText('a'.repeat(500), 10)).toHaveLength(10);
    expect(sanitizeText(42)).toBe('');
    expect(sanitizeText(null)).toBe('');
  });
});

describe('phone & OTP validation', () => {
  it('sanitizeDigits keeps digits only', () => {
    expect(sanitizeDigits('+91 98765-43210')).toBe('919876543210');
    expect(sanitizeDigits(undefined)).toBe('');
  });
  it.each([
    ['9876543210', '9876543210'],
    ['+91 98765 43210', '9876543210'],
    ['09876543210', '9876543210'],
  ])('normalises %s', (input, out) => {
    expect(normalizeIndianMobile(input)).toBe(out);
  });
  it.each(['12345', '5876543210', 'abcdefghij', '98765432101234'])('rejects %s', input => {
    expect(normalizeIndianMobile(input)).toBeNull();
  });
  it('validates OTP format', () => {
    expect(isValidOtp('123456')).toBe(true);
    expect(isValidOtp('12345')).toBe(false);
    expect(isValidOtp('12345a')).toBe(false);
    expect(isValidOtp(123456)).toBe(false);
    expect(isValidOtp('1234', 4)).toBe(true);
  });
});

describe('masking', () => {
  it('masks phone numbers', () => {
    expect(maskPhone('9876543210')).toBe('******3210');
    expect(maskPhone('12')).toBe('****');
  });
  it('masks emails', () => {
    expect(maskEmail('jane.doe@example.com')).toBe('j***@example.com');
    expect(maskEmail('invalid')).toBe('***');
  });
});

describe('isSecureUrl', () => {
  it('accepts https', () => expect(isSecureUrl('https://api.urbansip.example.com/v1')).toBe(true));
  it('rejects http and junk', () => {
    expect(isSecureUrl('http://api.urbansip.example.com')).toBe(false);
    expect(isSecureUrl('ftp://x.com')).toBe(false);
    expect(isSecureUrl('not a url')).toBe(false);
  });
  it('allows localhost http only when permitted', () => {
    expect(isSecureUrl('http://localhost:3000', false)).toBe(false);
    expect(isSecureUrl('http://localhost:3000', true)).toBe(true);
    expect(isSecureUrl('http://evil.com', true)).toBe(false);
  });
});

import {formatIndianMobile, toE164, toTenDigitMobile} from '../../src/security/sanitize';

describe('mobile helpers', () => {
  it('toTenDigitMobile strips prefixes and caps length', () => {
    expect(toTenDigitMobile('+91 98765 43210')).toBe('9876543210');
    expect(toTenDigitMobile('09876543210')).toBe('9876543210');
    expect(toTenDigitMobile('98765432109999')).toBe('9876543210');
    expect(toTenDigitMobile('abc')).toBe('');
    expect(toTenDigitMobile('98765')).toBe('98765');
  });
  it('formats and converts to E.164', () => {
    expect(formatIndianMobile('9876543210')).toBe('98765 43210');
    expect(formatIndianMobile('98765')).toBe('98765');
    expect(toE164('9876543210')).toBe('+919876543210');
  });
});
