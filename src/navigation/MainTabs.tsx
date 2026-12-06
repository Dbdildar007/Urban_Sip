import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {FloatingGlassTabBar} from '../components/glass/FloatingGlassTabBar';
import {
  AccountProfileScreen,
  ActiveOrdersScreen,
  DiningBookingScreen
} from '../screens/placeholders';
import type {MainTabParamList} from './types';
import HomeMenuScreen from '../screens/home/HomeMenuScreen';
const Tab = createBottomTabNavigator<MainTabParamList>();

const renderTabBar = (props: React.ComponentProps<typeof FloatingGlassTabBar>) => (
  <FloatingGlassTabBar {...props} />
);

export const MainTabs: React.FC = () => (
  <Tab.Navigator
    tabBar={renderTabBar}
    screenOptions={{headerShown: false, sceneStyle: {backgroundColor: 'transparent'}}}>
    <Tab.Screen name="HomeMenu" component={HomeMenuScreen} />
    <Tab.Screen name="DiningBooking" component={DiningBookingScreen} />
    <Tab.Screen name="ActiveOrders" component={ActiveOrdersScreen} />
    <Tab.Screen name="AccountProfile" component={AccountProfileScreen} />
  </Tab.Navigator>
);
