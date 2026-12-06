import React from 'react';
import {screen} from '@testing-library/react-native';
import * as Screens from '../../src/screens/placeholders';
import {renderWithProviders} from '../../test-utils/renderWithProviders';

const cases: Array<[string, React.FC]> = [
  ['DiningBookingScreen', Screens.DiningBookingScreen],
  ['ActiveOrdersScreen', Screens.ActiveOrdersScreen],
  ['AccountProfileScreen', Screens.AccountProfileScreen],
  ['DishCustomizationSheetScreen', Screens.DishCustomizationSheetScreen],
  ['CartCheckoutScreen', Screens.CartCheckoutScreen],
  ['ActiveDineInScreen', Screens.ActiveDineInScreen],
  ['OrderHistoryScreen', Screens.OrderHistoryScreen],
  ['SearchFilterScreen', Screens.SearchFilterScreen],
  ['OffersRewardsScreen', Screens.OffersRewardsScreen],
  ['SavedAddressesScreen', Screens.SavedAddressesScreen],
];

describe('placeholder screens', () => {
  it.each(cases)('%s renders "Hello <ScreenName>"', async (name, Screen) => {
    await renderWithProviders(<Screen />);
    expect(screen.getByText(`Hello ${name}`)).toBeTruthy();
    expect(screen.getByTestId(`screen-${name}`)).toBeTruthy();
  });

  it('covers every required placeholder screen', () => {
    expect(cases).toHaveLength(10);
  });

  it('HomeMenuScreen renders its menu header', async () => {
    await renderWithProviders(<Screens.HomeMenuScreen />);
    expect(screen.getByText('Urban Sip — Home Menu')).toBeTruthy();
    expect(screen.getByTestId('home-menu-screen')).toBeTruthy();
  });
});