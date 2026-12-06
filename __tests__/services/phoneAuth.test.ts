const mockSync = jest.fn();
jest.mock('../../src/services/profileService', () => ({
  ...jest.requireActual('../../src/services/profileService'),
  syncWithRetry: (...a: unknown[]) => mockSync(...a),
}));

import * as fb from '../../test-utils/firebaseMock';
import {SecureKeys, secureGet} from '../../src/security/secureStorage';
import {ProfileSyncError} from '../../src/services/profileService';
import {
  completeLogin,
  confirmOtp,
  ensureSignedOut,
  getCurrentIdToken,
  startPhoneVerification,
  subscribeToPhoneSignIn,
} from '../../src/services/phoneAuth';

const handlers = () => ({
  onCodeSent: jest.fn(),
  onAutoVerified: jest.fn(),
  onTimeout: jest.fn(),
  onError: jest.fn(),
});

describe('phoneAuth service', () => {
  beforeEach(() => {
    fb.resetFirebaseMock();
    mockSync.mockReset();
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  it('forwards Firebase snapshot states to handlers', () => {
    const h = handlers();
    startPhoneVerification('+919876543210', h, true);
    expect(fb.verifyPhoneNumber).toHaveBeenCalledWith(expect.anything(), '+919876543210', 60, true);
    fb.emitSnapshot({state: 'sent', verificationId: 'v1'});
    fb.emitSnapshot({state: 'verified', verificationId: 'v1', code: '123456'});
    fb.emitSnapshot({state: 'timeout'});
    fb.emitSnapshot({state: 'error', error: {code: 'auth/too-many-requests'}});
    fb.firebaseState.onError?.({code: 'auth/network-request-failed'});
    expect(h.onCodeSent).toHaveBeenCalledWith('v1');
    expect(h.onAutoVerified).toHaveBeenCalledWith({verificationId: 'v1', code: '123456'});
    expect(h.onTimeout).toHaveBeenCalled();
    expect(h.onError.mock.calls[0][0].kind).toBe('rate_limited');
    expect(h.onError.mock.calls[1][0].kind).toBe('network');
  });

  it('stops delivering events after cancel', () => {
    const h = handlers();
    const stop = startPhoneVerification('+91', h, false);
    stop();
    fb.emitSnapshot({state: 'sent'});
    expect(h.onCodeSent).not.toHaveBeenCalled();
  });

  it('confirmOtp builds a phone credential', async () => {
    await confirmOtp('vid', '123456');
    expect(fb.PhoneAuthProvider.credential).toHaveBeenCalledWith('vid', '123456');
    expect(fb.signInWithCredential).toHaveBeenCalled();
  });

  it('ensureSignedOut only signs out when a user exists', async () => {
    await ensureSignedOut();
    expect(fb.signOut).not.toHaveBeenCalled();
    fb.firebaseState.currentUser = fb.makeUser();
    await ensureSignedOut();
    expect(fb.signOut).toHaveBeenCalled();
  });

  it('subscribeToPhoneSignIn only reports the matching phone', () => {
    const cb = jest.fn();
    const unsub = subscribeToPhoneSignIn('+919876543210', cb);
    fb.emitAuthUser(null);
    fb.emitAuthUser(fb.makeUser('+910000000000'));
    expect(cb).not.toHaveBeenCalled();
    fb.emitAuthUser(fb.makeUser());
    expect(cb).toHaveBeenCalledTimes(1);
    unsub();
    fb.emitAuthUser(fb.makeUser());
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it('getCurrentIdToken returns null when signed out', async () => {
    expect(await getCurrentIdToken()).toBeNull();
    fb.firebaseState.currentUser = fb.makeUser();
    expect(await getCurrentIdToken()).toBe('firebase-id-token');
  });

  describe('completeLogin', () => {
    it('stores the token in secure storage and syncs the profile', async () => {
      mockSync.mockResolvedValue({profile: {id: 'u'}, isNewUser: true});
      const out = await completeLogin(fb.makeUser() as never);
      expect(out.synced).toBe(true);
      expect(await secureGet(SecureKeys.accessToken)).toBe('firebase-id-token');
    });

    it('lets the user in but queues a retry when sync fails', async () => {
      mockSync.mockRejectedValue(new ProfileSyncError(500, 'x'));
      const out = await completeLogin(fb.makeUser() as never);
      expect(out.synced).toBe(false);
      expect(await secureGet(SecureKeys.pendingProfileSync)).toBe('1');
    });

    it('signs out and rejects blocked accounts', async () => {
      mockSync.mockRejectedValue(new ProfileSyncError(403, 'blocked'));
      await expect(completeLogin(fb.makeUser() as never)).rejects.toMatchObject({kind: 'blocked'});
      expect(await secureGet(SecureKeys.accessToken)).toBeNull();
      expect(fb.signOut).toHaveBeenCalled();
    });
  });
});
