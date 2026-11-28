import React from 'react';
import {DefaultTheme, NavigationContainer, Theme} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {RootNavigator} from './src/navigation/RootNavigator';
import {CartProvider} from './src/store/cartStore';
import {Colors} from './src/theme/designTokens';

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.surface,
    card: Colors.surface,
    primary: Colors.primary,
    text: Colors.onSurface,
  },
};

const App: React.FC = () => (
  <SafeAreaProvider>
    <CartProvider>
      <NavigationContainer theme={navTheme}>
        <RootNavigator />
      </NavigationContainer>
    </CartProvider>
  </SafeAreaProvider>
);

export default App;
