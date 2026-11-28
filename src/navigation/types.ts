import type {NavigatorScreenParams} from '@react-navigation/native';

export type MainTabParamList = {
  HomeMenu: undefined;
  DiningBooking: undefined;
  ActiveOrders: undefined;
  AccountProfile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  MobileOtpLogin: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  DishCustomizationSheet: undefined;
  CartCheckout: undefined;
  ActiveDineIn: undefined;
  OrderHistory: undefined;
  SearchFilter: undefined;
  OffersRewards: undefined;
  SavedAddresses: undefined;
};
