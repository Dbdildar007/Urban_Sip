import {
  PhoneAuthProvider,
  getAuth,
  getIdToken,
  onAuthStateChanged,
  signInWithCredential,
  signOut,
  verifyPhoneNumber,
} from '@react-native-firebase/auth';
import {SecureKeys, secureRemove, secureSet} from '../security/secureStorage';
import {AuthFlowError, mapAuthError} from './authErrors';
import {
  markProfileSyncPending,
  syncWithRetry,
  ProfileSyncError,
  SyncResult,
} from './profileService';
import {makeAuthError} from './authErrors';

export const AUTO_RETRIEVAL_TIMEOUT_SECONDS = 60;

export interface VerificationHandlers {
  onCodeSent: (verificationId: string) => void;
  /** Android auto-retrieval: Firebase read the SMS for us. */
  onAutoVerified: (info: {verificationId: string; code: string | null}) => void;
  onTimeout: () => void;
  onError: (error: AuthFlowError) => void;
}

/** Starts a Firebase phone verification. Returns a function that stops listening. */
export const startPhoneVerification = (
  e164: string,
  handlers: VerificationHandlers,
  forceResend: boolean,
): (() => void) => {
  let active = true;
  const guard =
    <T extends unknown[]>(fn: (...a: T) => void) =>
    (...a: T) => {
      if (active) {
        fn(...a);
      }
    };
  verifyPhoneNumber(getAuth(), e164, AUTO_RETRIEVAL_TIMEOUT_SECONDS, forceResend).on(
    'state_changed',
    guard(snapshot => {
      switch (snapshot.state) {
        case 'sent':
          handlers.onCodeSent(snapshot.verificationId);
          break;
        case 'verified':
          handlers.onAutoVerified({verificationId: snapshot.verificationId, code: snapshot.code});
          break;
        case 'timeout':
          handlers.onTimeout();
          break;
        case 'error':
          handlers.onError(mapAuthError(snapshot.error));
          break;
      }
    }),
    guard(err => handlers.onError(mapAuthError(err))),
  );
  return () => {
    active = false;
  };
};

export const confirmOtp = (verificationId: string, code: string) =>
  signInWithCredential(getAuth(), PhoneAuthProvider.credential(verificationId, code));

/** Clears any stale Firebase session so "already signed in" can't masquerade as an OTP success. */
export const ensureSignedOut = async (): Promise<void> => {
  const auth = getAuth();
  if (auth.currentUser) {
    await signOut(auth);
  }
};

/** Covers Android instant verification, where Firebase signs in without a typed code. */
export const subscribeToPhoneSignIn = (
  e164: string,
  onUser: (user: NonNullable<ReturnType<typeof getAuth>['currentUser']>) => void,
): (() => void) =>
  onAuthStateChanged(getAuth(), user => {
    if (user && user.phoneNumber === e164) {
      onUser(user);
    }
  });

type FirebaseUser = NonNullable<ReturnType<typeof getAuth>['currentUser']>;

export const getCurrentIdToken = async (): Promise<string | null> => {
  const user = getAuth().currentUser;
  return user ? getIdToken(user) : null;
};

export interface LoginOutcome {
  synced: boolean;
  sync?: SyncResult;
}

/**
 * Post-OTP: store the token securely, then create/update the customer record in Supabase.
 * A sync failure never blocks a verified user; it is retried on next launch.
 */
export const completeLogin = async (user: FirebaseUser): Promise<LoginOutcome> => {
  const idToken = await getIdToken(user);
  await secureSet(SecureKeys.accessToken, idToken);
  try {
    return {synced: true, sync: await syncWithRetry(idToken)};
  } catch (e) {
    if (e instanceof ProfileSyncError && e.status === 403) {
      await signOutEverywhere();
      throw makeAuthError('blocked', 'ACCOUNT_BLOCKED');
    }
    await markProfileSyncPending();
    return {synced: false};
  }
};

export const signOutEverywhere = async (): Promise<void> => {
  await secureRemove(SecureKeys.accessToken);
  await signOut(getAuth()).catch(() => undefined);
};
