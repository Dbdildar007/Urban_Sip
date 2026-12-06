import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SplashScreen} from '../screens/splash/SplashScreen';
import WelcomeScreen from '../screens/welcome/WelcomeScreen';
import {MobileOtpLoginScreen} from '../screens/auth/MobileOtpLoginScreen';
import {
  ActiveDineInScreen,
  CartCheckoutScreen,
  DishCustomizationSheetScreen,
  OffersRewardsScreen,
  OrderHistoryScreen,
  SavedAddressesScreen,
  SearchFilterScreen,
} from '../screens/placeholders';
import {MainTabs} from './MainTabs';
import type {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => (
  <Stack.Navigator initialRouteName="Splash" screenOptions={{headerShown: false}}>
    <Stack.Screen
      name="Splash"
      component={SplashScreen}
      options={{gestureEnabled: false, animation: 'fade'}}
    />
    <Stack.Screen
      name="Welcome"
      component={WelcomeScreen}
      options={{gestureEnabled: false, animation: 'fade'}}
    />
    <Stack.Screen name="MobileOtpLogin" component={MobileOtpLoginScreen} />
    <Stack.Screen
      name="MainTabs"
      component={MainTabs}
      options={{gestureEnabled: false, animation: 'fade'}}
    />
    <Stack.Screen
      name="DishCustomizationSheet"
      component={DishCustomizationSheetScreen}
      options={{presentation: 'modal'}}
    />
    <Stack.Screen name="CartCheckout" component={CartCheckoutScreen} />
    <Stack.Screen name="ActiveDineIn" component={ActiveDineInScreen} />
    <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
    <Stack.Screen name="SearchFilter" component={SearchFilterScreen} />
    <Stack.Screen name="OffersRewards" component={OffersRewardsScreen} />
    <Stack.Screen name="SavedAddresses" component={SavedAddressesScreen} />
  </Stack.Navigator>
);
