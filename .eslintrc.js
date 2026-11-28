module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['coverage/', 'node_modules/', 'android/', 'ios/', 'e2e/'],
  rules: {
    'react-native/no-inline-styles': 'off',
    'eslint-comments/no-unused-disable': 'off',
  },
};
