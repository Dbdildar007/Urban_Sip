import React from 'react';
import {fireEvent, screen} from '@testing-library/react-native';
import WelcomeScreen from '../../src/screens/welcome/WelcomeScreen';
import {renderWithProviders} from '../../test-utils/renderWithProviders';

const mockNavigate = jest.fn();
const mockReset = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({navigate: mockNavigate, reset: mockReset}),
}));

describe('WelcomeScreen', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockReset.mockClear();
  });

  it('renders brand identity, badges, privileges, features, and CTAs', async () => {
    await renderWithProviders(<WelcomeScreen />);

    expect(screen.getByTestId('welcome-screen')).toBeTruthy();
    expect(screen.getByTestId('welcome-est-pill')).toBeTruthy();
    expect(screen.getByText('✦ EST. 2021 • THE CRAFT CELLAR')).toBeTruthy();
    expect(screen.getByText('Skip →')).toBeTruthy();
    expect(screen.getByText('NOCTURNAL LOUNGE & DINING')).toBeTruthy();
    expect(screen.getByTestId('welcome-brand-title')).toHaveTextContent('URBAN SIP');
    expect(
      screen.getByText(
        'Where craft mixology meets slow-simmered artisanal plates and effortless hospitality.',
      ),
    ).toBeTruthy();
    expect(screen.getByTestId('welcome-rating-pill')).toBeTruthy();
    expect(screen.getByText('★ 4.9 (42k+ Lounge Patrons)')).toBeTruthy();
    expect(screen.getByText('FIRST-TIME GUEST PRIVILEGES')).toBeTruthy();
    expect(screen.getByText('₹150 OFF')).toBeTruthy();
    expect(screen.getByText('SIPWELCOME')).toBeTruthy();
    expect(screen.getByText('Free Artisanal Dessert')).toBeTruthy();
    expect(screen.getByText('2X Lounge Rewards')).toBeTruthy();
    expect(screen.getByTestId('welcome-feature-grid')).toBeTruthy();
    expect(screen.getByText('Small-Batch Crafted')).toBeTruthy();
    expect(screen.getByText('Live Kitchen & Bar')).toBeTruthy();
    expect(screen.getByText('30-Min Dispatch')).toBeTruthy();
    expect(screen.getByText('Priority Table Booking')).toBeTruthy();
    expect(screen.getByText('Explore Menu & Order')).toBeTruthy();
    expect(screen.getByText('📱  Sign In with Mobile (+91)')).toBeTruthy();
    expect(screen.getByText('Continue as Guest & Browse Locations')).toBeTruthy();
  });

  it('allows selecting a privilege perk card', async () => {
    await renderWithProviders(<WelcomeScreen />);

    const chefTreatCard = screen.getByTestId('privilege-card-chef-treat');
    expect(chefTreatCard.props.accessibilityState?.selected).toBe(false);

    await fireEvent.press(chefTreatCard);
    expect(chefTreatCard.props.accessibilityState?.selected).toBe(true);
    expect(screen.getAllByText('Selected').length).toBeGreaterThan(0);
  });

  it('opens mobile login from the mobile sign-in button', async () => {
    await renderWithProviders(<WelcomeScreen />);

    await fireEvent.press(screen.getByTestId('welcome-mobile-signin-btn'));
    expect(mockNavigate).toHaveBeenCalledWith('MobileOtpLogin');
  });

  it('resets navigation to MainTabs HomeMenu from primary CTA, skip, or guest link', async () => {
    await renderWithProviders(<WelcomeScreen />);

    await fireEvent.press(screen.getByTestId('welcome-explore-cta'));
    expect(mockReset).toHaveBeenCalledWith({
      index: 0,
      routes: [{name: 'MainTabs', params: {screen: 'HomeMenu'}}],
    });

    mockReset.mockClear();
    await fireEvent.press(screen.getByTestId('welcome-skip-btn'));
    expect(mockReset).toHaveBeenCalledWith({
      index: 0,
      routes: [{name: 'MainTabs', params: {screen: 'HomeMenu'}}],
    });

    mockReset.mockClear();
    await fireEvent.press(screen.getByTestId('welcome-guest-locations-btn'));
    expect(mockReset).toHaveBeenCalledWith({
      index: 0,
      routes: [{name: 'MainTabs', params: {screen: 'HomeMenu'}}],
    });
  });

  it('exposes accessible buttons', async () => {
    await renderWithProviders(<WelcomeScreen />);

    expect(
      screen.getByRole('button', {name: 'Explore Menu and Order'}),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {name: 'Sign In with Mobile Number'}),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: 'Continue as Guest and Browse Locations',
      }),
    ).toBeTruthy();
  });
});