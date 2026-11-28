import React from 'react';
import {StyleProp, StyleSheet, View, ViewStyle} from 'react-native';
import {Colors, Radii, Typography} from '../../theme/designTokens';
import {Icon, IconName} from '../icons/Icon';
import {AppText} from './AppText';
import {GlassSurface} from './GlassSurface';

export interface GlassPillProps {
  label: string;
  icon?: IconName;
  /** Small glowing status dot (e.g. "Open Now"). */
  dot?: boolean;
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const GlassPill: React.FC<GlassPillProps> = ({
  label,
  icon,
  dot,
  tone = 'light',
  size = 'md',
  style,
  testID,
}) => {
  const isLight = tone === 'light';
  const textColor = isLight ? Colors.onSurfaceVariant : '#FFFFFF';
  return (
    <GlassSurface
      testID={testID}
      variant={tone}
      borderRadius={Radii.full}
      blurAmount={14}
      style={[styles.shadowless, style]}>
      <View style={[styles.row, size === 'sm' ? styles.rowSm : styles.rowMd]}>
        {dot ? <View style={styles.dot} /> : null}
        {icon ? <Icon name={icon} size={18} color={Colors.primary} /> : null}
        <AppText
          style={[size === 'sm' ? Typography.labelLg : Typography.bodyLg, {color: textColor}]}
          numberOfLines={1}>
          {label}
        </AppText>
      </View>
    </GlassSurface>
  );
};

const styles = StyleSheet.create({
  shadowless: {shadowOpacity: 0, elevation: 0},
  row: {flexDirection: 'row', alignItems: 'center', gap: 10},
  rowMd: {paddingHorizontal: 16, paddingVertical: 11},
  rowSm: {paddingHorizontal: 14, paddingVertical: 8},
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primaryContainer,
    shadowColor: Colors.primaryContainer,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 0},
  },
});
