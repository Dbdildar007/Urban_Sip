import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {Colors, Radii, Typography} from '../../theme/designTokens';
import {AppText} from './AppText';
import {GlassSurface} from './GlassSurface';

export interface GlassLoaderProps {
  message: string;
  testID?: string;
}

/** Full-screen scrim + glass card spinner (blocks taps while OTP is sent / verified). */
export const GlassLoader: React.FC<GlassLoaderProps> = ({message, testID = 'glass-loader'}) => (
  <View
    testID={testID}
    style={styles.scrim}
    accessibilityViewIsModal
    accessibilityLiveRegion="polite"
    accessibilityLabel={message}>
    <GlassSurface borderRadius={Radii.lg} blurAmount={18}>
      <View style={styles.card}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <AppText style={[Typography.labelLg, styles.text]}>{message}</AppText>
      </View>
    </GlassSurface>
  </View>
);

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(36,10,18,0.28)',
  },
  card: {paddingVertical: 24, paddingHorizontal: 32, alignItems: 'center', gap: 14, minWidth: 190},
  text: {color: Colors.onSurface, textAlign: 'center'},
});
