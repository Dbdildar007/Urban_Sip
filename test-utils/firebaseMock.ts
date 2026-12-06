/* eslint-disable */
/** Controllable stand-in for @react-native-firebase/auth (modular API). */
type Snapshot = {state: string; verificationId: string; code: string | null; error: any};

export const firebaseState: {
  currentUser: any;
  onSnapshot: ((s: Snapshot) => void) | null;
  onError: ((e: any) => void) | null;
  authListeners: Array<(u: any) => void>;
} = {currentUser: null, onSnapshot: null, onError: null, authListeners: []};

export const makeUser = (phone = '+919876543210') => ({uid: 'uid_123', phoneNumber: phone});

export const getAuth = jest.fn(() => ({
  get currentUser() {
    return firebaseState.currentUser;
  },
}));

export const verifyPhoneNumber = jest.fn(() => {
  const listener: any = {
    on: (_evt: string, cb: any, err: any) => {
      firebaseState.onSnapshot = cb;
      firebaseState.onError = err;
      return listener;
    },
  };
  return listener;
});

export const PhoneAuthProvider = {
  credential: jest.fn((verificationId: string, code: string) => ({verificationId, code})),
};

export const signInWithCredential = jest.fn(async () => ({user: makeUser()}));
export const signOut = jest.fn(async () => {
  firebaseState.currentUser = null;
});
export const getIdToken = jest.fn(async () => 'firebase-id-token');
export const onAuthStateChanged = jest.fn((_auth: any, cb: (u: any) => void) => {
  firebaseState.authListeners.push(cb);
  return () => {
    firebaseState.authListeners = firebaseState.authListeners.filter(l => l !== cb);
  };
});

export const emitSnapshot = (s: Partial<Snapshot> & {state: string}) =>
  firebaseState.onSnapshot?.({verificationId: 'vid-1', code: null, error: null, ...s});
export const emitAuthUser = (u: any) => firebaseState.authListeners.forEach(l => l(u));

export const resetFirebaseMock = () => {
  firebaseState.currentUser = null;
  firebaseState.onSnapshot = null;
  firebaseState.onError = null;
  firebaseState.authListeners = [];
  [
    getAuth,
    verifyPhoneNumber,
    PhoneAuthProvider.credential,
    signInWithCredential,
    signOut,
    getIdToken,
    onAuthStateChanged,
  ].forEach((m: any) => m.mockClear());
  signInWithCredential.mockImplementation(async () => ({user: makeUser()}));
};
