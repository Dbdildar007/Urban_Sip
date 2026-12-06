/* eslint-env jest */

jest.mock('@react-native-firebase/auth', () =>
  require('../../test-utils/firebaseMock'),
);
jest.mock('react-native-otp-verify', () => ({requestHint: jest.fn()}));
jest.mock('@react-native-firebase/auth', () =>
  require('./test-utils/firebaseMock'),
);
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-community/blur', () => {
  const {View} = require('react-native');
  return {BlurView: View};
});
jest.mock('react-native-linear-gradient', () => {
  const {View} = require('react-native');
  return {__esModule: true, default: View};
});
jest.mock('react-native-keychain', () => {
  const store = {};
  return {
    ACCESSIBLE: {WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WhenUnlockedThisDeviceOnly'},
    setGenericPassword: jest.fn(async (u, p, o) => {
      store[o.service] = {username: u, password: p};
      return {service: o.service};
    }),
    getGenericPassword: jest.fn(async o => store[o.service] || false),
    resetGenericPassword: jest.fn(async o => {
      delete store[o.service];
      return true;
    }),
  };
});