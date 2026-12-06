const mockInvoke = jest.fn();
let mockClient: unknown = {functions: {invoke: (...a: unknown[]) => mockInvoke(...a)}};
jest.mock('../../src/services/supabase', () => ({getSupabase: () => mockClient}));

import {SecureKeys, secureGet, secureRemove} from '../../src/security/secureStorage';
import {
  ProfileSyncError,
  markProfileSyncPending,
  retryPendingProfileSync,
  syncUserProfile,
  syncWithRetry,
} from '../../src/services/profileService';

const ok = {data: {profile: {id: 'u1'}, isNewUser: true}, error: null};

describe('profileService', () => {
  beforeEach(() => {
    mockInvoke.mockReset();
    mockClient = {functions: {invoke: (...a: unknown[]) => mockInvoke(...a)}};
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  it('sends the Firebase token in x-firebase-token with device info', async () => {
    mockInvoke.mockResolvedValue(ok);
    const r = await syncUserProfile('tok');
    expect(r.isNewUser).toBe(true);
    const [name, opts] = mockInvoke.mock.calls[0];
    expect(name).toBe('sync-user');
    expect(opts.headers).toEqual({'x-firebase-token': 'tok'});
    expect(opts.body).toMatchObject({
      platform: expect.stringMatching(/ios|android/),
      deviceId: expect.any(String),
    });
  });

  it('reuses the same device id across calls', async () => {
    mockInvoke.mockResolvedValue(ok);
    await syncUserProfile('a');
    await syncUserProfile('b');
    expect(mockInvoke.mock.calls[0][1].body.deviceId).toBe(
      mockInvoke.mock.calls[1][1].body.deviceId,
    );
  });

  it('throws ProfileSyncError with HTTP status', async () => {
    mockInvoke.mockResolvedValue({data: null, error: {context: {status: 403}}});
    await expect(syncUserProfile('t')).rejects.toMatchObject({status: 403});
    mockClient = null;
    await expect(syncUserProfile('t')).rejects.toBeInstanceOf(ProfileSyncError);
  });

  it('retries transient failures but not 4xx', async () => {
    mockInvoke
      .mockResolvedValueOnce({data: null, error: {context: {status: 500}}})
      .mockResolvedValueOnce(ok);
    await expect(syncWithRetry('t', 3, 1)).resolves.toMatchObject({isNewUser: true});
    expect(mockInvoke).toHaveBeenCalledTimes(2);

    mockInvoke.mockReset();
    mockInvoke.mockResolvedValue({data: null, error: {context: {status: 401}}});
    await expect(syncWithRetry('t', 3, 1)).rejects.toMatchObject({status: 401});
    expect(mockInvoke).toHaveBeenCalledTimes(1);

    mockInvoke.mockReset();
    mockInvoke.mockResolvedValue({data: null, error: {}});
    await expect(syncWithRetry('t', 2, 1)).rejects.toBeDefined();
    expect(mockInvoke).toHaveBeenCalledTimes(2);
  });

  it('completes a pending sync on next launch', async () => {
    await retryPendingProfileSync(async () => 'tok'); // nothing pending: no-op
    expect(mockInvoke).not.toHaveBeenCalled();

    await markProfileSyncPending();
    mockInvoke.mockResolvedValue(ok);
    await retryPendingProfileSync(async () => 'tok');
    expect(await secureGet(SecureKeys.pendingProfileSync)).toBeNull();
  });

  it('keeps the flag when still failing or signed out', async () => {
    await markProfileSyncPending();
    mockInvoke.mockResolvedValue({data: null, error: {context: {status: 500}}});
    await retryPendingProfileSync(async () => 'tok');
    expect(await secureGet(SecureKeys.pendingProfileSync)).toBe('1');
    await retryPendingProfileSync(async () => null);
    expect(await secureGet(SecureKeys.pendingProfileSync)).toBe('1');
    await secureRemove(SecureKeys.pendingProfileSync);
  });
});
