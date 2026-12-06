import React from 'react';
import {ActivityIndicator, Pressable, StyleProp, StyleSheet, View, ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {Colors, Radii, Typography} from '../../theme/designTokens';
import {Icon, IconName} from '../icons/Icon';
import {AppText} from './AppText';

export interface GlassButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  trailingIcon?: IconName;
  variant?: 'primary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  label,
  onPress,
  icon,
  trailingIcon,
  variant = 'primary',
  loading = false,
  disabled = false,
  height = 56,
  style,
  testID,
  accessibilityHint,
}) => {
  const isPrimary = variant === 'primary';
  const inactive = disabled || loading;
  const fg = isPrimary ? '#FFFFFF' : Colors.onSurfaceVariant;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{disabled: inactive, busy: loading}}
      disabled={inactive}
      onPress={onPress}
      style={({pressed}) => [
        styles.base,
        {
          height,
          borderRadius: Radii.full,
          opacity: pressed && !inactive ? 0.9 : 1,
        },
        style,
      ]}>
      {isPrimary ? (
        <LinearGradient
          colors={
            inactive
              ? [Colors.surfaceTint, Colors.onSurface]
              : [Colors.primary, '#00A892']
          }
          start={{x: 0, y: 0.5}}
          end={{x: 1, y: 0.5}}
          style={[StyleSheet.absoluteFill, {borderRadius: Radii.full}]}
        />
      ) : null}
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={fg} />
        ) : (
          <>
            {icon ? <Icon name={icon} size={22} color={fg} /> : null}
            <AppText style={[Typography.titleMd, {color: fg}]} numberOfLines={1}>
              {label}
            </AppText>
            {trailingIcon ? <Icon name={trailingIcon} size={20} color={fg} /> : null}
          </>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    paddingHorizontal: 20,
  },
  row: {flexDirection: 'row', alignItems: 'center', gap: 10},
});