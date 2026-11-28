import {logger, maskPII, redact} from '../../src/security/logger';

describe('PII masking', () => {
  it('masks phone numbers, emails and bearer tokens', () => {
    const out = maskPII('call +91 98765 43210 or jane@example.com with Bearer abc.def.ghi');
    expect(out).not.toContain('98765');
    expect(out).toContain('3210');
    expect(out).toContain('[EMAIL]');
    expect(out).toContain('Bearer [REDACTED]');
  });

  it('redacts secret keys deeply', () => {
    const out = redact({
      user: {phone: '9876543210', accessToken: 'secret', list: ['a@b.co']},
    }) as any;
    expect(out.user.accessToken).toBe('[REDACTED]');
    expect(out.user.phone).toBe('******3210');
    expect(out.user.list[0]).toBe('[EMAIL]');
  });

  it('logger emits masked output', () => {
    const spy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    logger.warn('otp for 9876543210', {otp: '123456'});
    expect(spy.mock.calls[0][0]).not.toContain('98765');
    expect(spy.mock.calls[0][1]).toEqual({otp: '[REDACTED]'});
    spy.mockRestore();
  });

  it('passes primitives through redact', () => {
    expect(redact(5)).toBe(5);
    expect(redact(null)).toBeNull();
  });
});
