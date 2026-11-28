import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors, Radii, Spacing, Typography} from '../../theme/designTokens';
import {useResponsive} from '../../theme/responsive';
import {Icon, IconName} from '../icons/Icon';
import {AppText} from './AppText';
import {GlassSurface} from './GlassSurface';

const TAB_META: Record<string, {label: string; icon: IconName}> = {
  HomeMenu: {label: 'Home', icon: 'home'},
  DiningBooking: {label: 'Dining', icon: 'dining'},
  ActiveOrders: {label: 'Orders', icon: 'orders'},
  AccountProfile: {label: 'Account', icon: 'account'},
};

export const FloatingGlassTabBar: React.FC<BottomTabBarProps> = ({state, navigation}) => {
  const insets = useSafeAreaInsets();
  const {maxContentWidth, horizontalMargin} = useResponsive();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, {bottom: Spacing.margin + Math.round(insets.bottom * 0.5)}]}>
      <GlassSurface
        testID="floating-tab-bar"
        borderRadius={Radii.full}
        blurAmount={24}
        style={{width: Math.min(maxContentWidth - horizontalMargin * 2, 420)}}>
        <View style={styles.row} accessibilityRole="tablist">
          {state.routes.map((route, index) => {
            const meta = TAB_META[route.name] ?? {label: route.name, icon: 'home' as IconName};
            const focused = state.index === index;
            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };
            return (
              <Pressable
                key={route.key}
                testID={`tab-${route.name}`}
                accessibilityRole="tab"
                accessibilityLabel={meta.label}
                accessibilityState={{selected: focused}}
                onPress={onPress}
                style={styles.item}>
                <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                  <Icon
                    name={meta.icon}
                    size={22}
                    color={focused ? Colors.primaryContainer : Colors.onSurfaceVariant}
                    strokeWidth={focused ? 2.3 : 1.8}
                  />
                </View>
                <AppText
                  style={[
                    Typography.labelMd,
                    {color: focused ? Colors.primary : Colors.onSurfaceVariant},
                  ]}>
                  {meta.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </GlassSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {position: 'absolute', left: 0, right: 0, alignItems: 'center'},
  row: {flexDirection: 'row', paddingHorizontal: 8, paddingVertical: 8},
  item: {flex: 1, alignItems: 'center', gap: 2, paddingVertical: 2},
  iconWrap: {
    width: 48,
    height: 30,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: 'rgba(4,226,197,0.16)',
    shadowColor: Colors.primaryContainer,
    shadowOpacity: 0.7,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
  },
});
