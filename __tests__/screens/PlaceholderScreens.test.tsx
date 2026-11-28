import React from 'react';
import {screen} from '@testing-library/react-native';
import * as Screens from '../../src/screens/placeholders';
import {renderWithProviders} from '../../test-utils/renderWithProviders';

const cases: Array<[string, React.FC]> = [
  ['MobileOtpLoginScreen', Screens.MobileOtpLoginScreen],
  ['HomeMenuScreen', Screens.HomeMenuScreen],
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

  it('covers every required screen', () => {
    expect(cases).toHaveLength(12);
  });
});
