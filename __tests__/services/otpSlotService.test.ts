const mockRpc = jest.fn();
let mockClient: unknown = {rpc: (...a: unknown[]) => mockRpc(...a)};
jest.mock('../../src/services/supabase', () => ({getSupabase: () => mockClient}));

import {requestOtpSlot} from '../../src/services/otpSlotService';

describe('requestOtpSlot', () => {
  beforeEach(() => {
    mockRpc.mockReset();
    mockClient = {rpc: (...a: unknown[]) => mockRpc(...a)};
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  it('returns allowed + remaining', async () => {
    mockRpc.mockResolvedValue({data: {allowed: true, remaining: 2}, error: null});
    expect(await requestOtpSlot('+919876543210')).toEqual({allowed: true, remaining: 2});
    expect(mockRpc).toHaveBeenCalledWith('request_otp_slot', {p_phone: '+919876543210'});
  });

  it('returns the server decision when blocked', async () => {
    mockRpc.mockResolvedValue({
      data: {allowed: false, reason: 'limit', retry_after_seconds: 1800},
      error: null,
    });
    expect(await requestOtpSlot('+919876543210')).toEqual({
      allowed: false,
      reason: 'limit',
      retryAfterSeconds: 1800,
    });
  });

  it('fails open on rpc error, thrown error, or missing config', async () => {
    mockRpc.mockResolvedValueOnce({data: null, error: {code: '500'}});
    expect((await requestOtpSlot('+91')).allowed).toBe(true);
    mockRpc.mockRejectedValueOnce(new Error('offline'));
    expect((await requestOtpSlot('+91')).allowed).toBe(true);
    mockClient = null;
    expect(await requestOtpSlot('+91')).toEqual({allowed: true, remaining: null});
  });
});
