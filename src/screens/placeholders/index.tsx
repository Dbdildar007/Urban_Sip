import React from 'react';
import {ScreenPlaceholder} from '../../components/glass/ScreenPlaceholder';

const make = (name: string, opts: {inTabs?: boolean; showBack?: boolean}) => {
  const Screen: React.FC = () => <ScreenPlaceholder name={name} {...opts} />;
  Screen.displayName = name;
  return Screen;
};

// Auth
export const MobileOtpLoginScreen = make('MobileOtpLoginScreen', {showBack: true});
// Main tabs
export const HomeMenuScreen = make('HomeMenuScreen', {inTabs: true});
export const DiningBookingScreen = make('DiningBookingScreen', {inTabs: true});
export const ActiveOrdersScreen = make('ActiveOrdersScreen', {inTabs: true});
export const AccountProfileScreen = make('AccountProfileScreen', {inTabs: true});
// Ordering & dining flows
export const DishCustomizationSheetScreen = make('DishCustomizationSheetScreen', {showBack: true});
export const CartCheckoutScreen = make('CartCheckoutScreen', {showBack: true});
export const ActiveDineInScreen = make('ActiveDineInScreen', {showBack: true});
export const OrderHistoryScreen = make('OrderHistoryScreen', {showBack: true});
export const SearchFilterScreen = make('SearchFilterScreen', {showBack: true});
export const OffersRewardsScreen = make('OffersRewardsScreen', {showBack: true});
export const SavedAddressesScreen = make('SavedAddressesScreen', {showBack: true});
