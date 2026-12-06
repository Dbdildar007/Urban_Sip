import React from 'react';
import {AccessibilityInfo} from 'react-native';
import {fireEvent, screen} from '@testing-library/react-native';
import {RootNavigator} from '../../src/navigation/RootNavigator';
import {SecureKeys, secureRemove, secureSet} from '../../src/security/secureStorage';
import {renderWithProviders} from '../../test-utils/renderWithProviders';

jest.setTimeout(20000);

describe('navigation flows (integration)', () => {
  beforeEach(() => {
    // Reduce-motion shortens the splash to 800ms so real timers stay fast.
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  });
  afterEach(() => jest.restoreAllMocks());

  it('Splash -> Welcome -> Mobile OTP login', async () => {
    await secureRemove(SecureKeys.accessToken);
    await renderWithProviders(<RootNavigator />);
    expect(screen.getByTestId('splash-screen')).toBeTruthy();
    expect(await screen.findByTestId('welcome-screen', {}, {timeout: 6000})).toBeTruthy();
    await fireEvent.press(screen.getByTestId('welcome-mobile-signin-btn'));
    expect(await screen.findByTestId('screen-MobileOtpLoginScreen')).toBeTruthy();
    expect(screen.getByText('Your table is waiting.')).toBeTruthy();
  });

  it('Splash -> Welcome -> Guest -> Tabs, then switches through every tab', async () => {
    await secureRemove(SecureKeys.accessToken);
    await renderWithProviders(<RootNavigator />);
    await screen.findByTestId('welcome-screen', {}, {timeout: 6000});
    await fireEvent.press(screen.getByTestId('welcome-guest-locations-btn'));
    expect(await screen.findByTestId('home-menu-screen')).toBeTruthy();
    expect(screen.getByText('Urban Sip — Home Menu')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-DiningBooking'));
    expect(await screen.findByText('Hello DiningBookingScreen')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tab-ActiveOrders'));
    expect(await screen.findByText('Hello ActiveOrdersScreen')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tab-AccountProfile'));
    expect(await screen.findByText('Hello AccountProfileScreen')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tab-HomeMenu'));
    expect(await screen.findByTestId('home-menu-screen')).toBeTruthy();
  });

  it('skips Welcome when a session already exists', async () => {
    await secureSet(SecureKeys.accessToken, 'token');
    await renderWithProviders(<RootNavigator />);
    expect(await screen.findByTestId('home-menu-screen', {}, {timeout: 6000})).toBeTruthy();
    expect(screen.queryByTestId('welcome-screen')).toBeNull();
  });
});