/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: {
    args: {$0: 'jest', config: 'e2e/jest.config.js'},
    jest: {setupTimeout: 120000},
  },
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/UrbanSip.app',
      build:
        'xcodebuild -workspace ios/UrbanSip.xcworkspace -scheme UrbanSip -configuration Debug -sdk iphonesimulator -destination "generic/platform=iOS Simulator" -derivedDataPath ios/build CODE_SIGNING_ALLOWED=NO',
    },
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      testBinaryPath:
        'android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk',
      build:
        'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
      reversePorts: [8081],
    },
  },
  devices: {
    simulator: {type: 'ios.simulator', device: {type: 'iPhone 16'}},
    emulator: {type: 'android.emulator', device: {avdName: 'Pixel_7_API_34'}},
  },
  configurations: {
    'ios.sim.debug': {device: 'simulator', app: 'ios.debug'},
    'android.emu.debug': {device: 'emulator', app: 'android.debug'},
  },
};
