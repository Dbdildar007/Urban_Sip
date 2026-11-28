import React from 'react';
import {AccessibilityInfo} from 'react-native';
import {screen, waitFor} from '@testing-library/react-native';
import {SplashScreen} from '../../src/screens/splash/SplashScreen';
import {SecureKeys, secureRemove, secureSet} from '../../src/security/secureStorage';
import {renderWithProviders} from '../../test-utils/renderWithProviders';

const mockReset = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({reset: mockReset, navigate: jest.fn()}),
}));

jest.setTimeout(15000);

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

describe('SplashScreen', () => {
  beforeEach(() => mockReset.mockClear());
  afterEach(() => jest.restoreAllMocks());

  it('renders brand content from the reference design', async () => {
    await renderWithProviders(<SplashScreen />);
    expect(screen.getByTestId('splash-screen')).toBeTruthy();
    expect(screen.getByText(/URBAN/)).toBeTruthy();
    expect(screen.getByText('NOCTURNAL DINING & CRAFT CELLAR')).toBeTruthy();
    expect(screen.getByText('Downtown Quarter • Est. 2021')).toBeTruthy();
    expect(screen.getByTestId('splash-progress')).toBeTruthy();
  });

  it('does not navigate before the minimum display time', async () => {
    await renderWithProviders(<SplashScreen />);
    await sleep(400);
    expect(mockReset).not.toHaveBeenCalled();
  });

  describe('with reduced motion (short splash)', () => {
    beforeEach(() => {
      jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    });

    it('routes a signed-out user to Welcome', async () => {
      await secureRemove(SecureKeys.accessToken);
      await renderWithProviders(<SplashScreen />);
      await waitFor(
        () => expect(mockReset).toHaveBeenCalledWith({index: 0, routes: [{name: 'Welcome'}]}),
        {timeout: 5000},
      );
    });

    it('routes a signed-in user straight to the tabs', async () => {
      await secureSet(SecureKeys.accessToken, 'token');
      await renderWithProviders(<SplashScreen />);
      await waitFor(
        () => expect(mockReset).toHaveBeenCalledWith({index: 0, routes: [{name: 'MainTabs'}]}),
        {timeout: 5000},
      );
    });

    it('does not navigate after unmount', async () => {
      const view = await renderWithProviders(<SplashScreen />);
      await view.unmount();
      await sleep(1200);
      expect(mockReset).not.toHaveBeenCalled();
    });
  });
});
