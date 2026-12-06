import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors, FontFamily, Radii, Spacing, Typography} from '../../theme/designTokens';
import {useResponsive} from '../../theme/responsive';

export const HomeMenuScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {width, height, horizontalMargin, maxContentWidth, moderateScale} = useResponsive();

  const topBlobSize = Math.round(Math.min(width, height) * 0.72);
  const bottomBlobSize = Math.round(Math.min(width, height) * 0.66);

  return (
    <View testID="home-menu-screen" style={styles.root}>
      {/* Top-Right Soft Rose Ambient Shape */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientBlob,
          {
            width: topBlobSize,
            height: topBlobSize,
            borderRadius: Radii.full,
            top: -topBlobSize * 0.22,
            right: -topBlobSize * 0.18,
            backgroundColor: Colors.surfaceDim,
          },
        ]}
      />

      {/* Bottom-Left Soft Rose Ambient Shape */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientBlob,
          {
            width: bottomBlobSize,
            height: bottomBlobSize,
            borderRadius: Radii.full,
            bottom: -bottomBlobSize * 0.14,
            left: -bottomBlobSize * 0.22,
            backgroundColor: Colors.secondaryContainer,
          },
        ]}
      />

      {/* Centered Liquid Glass Card */}
      <View
        style={[
          styles.centerWrap,
          {
            paddingTop: insets.top + Spacing.md,
            paddingBottom: insets.bottom + Spacing.bottomDockClearance,
            paddingHorizontal: horizontalMargin,
          },
        ]}>
        <View style={[styles.glassCard, {maxWidth: maxContentWidth - horizontalMargin * 2}]}>
          <View style={styles.glassInnerTint} />
          <View style={styles.glassTopHighlight} />

          <Text
            testID="home-menu-title"
            style={[
              styles.title,
              {
                fontSize: moderateScale(Typography.headlineMd.fontSize),
                lineHeight: moderateScale(Typography.headlineMd.lineHeight),
              },
            ]}>
            Urban Sip — Home Menu
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                fontSize: moderateScale(Typography.bodyMd.fontSize),
                lineHeight: moderateScale(Typography.bodyMd.lineHeight),
              },
            ]}>
            Explore craft beverages, small plates, and cellar specials.
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  ambientBlob: {
    position: 'absolute',
    opacity: 0.72,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCard: {
    width: '100%',
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.glassLightBorder,
    backgroundColor: Colors.glassLightStart,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg + Spacing.xs,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  glassInnerTint: {

    backgroundColor: Colors.glassLightEnd,
  },
  glassTopHighlight: {
    position: 'absolute',
    top: 0,
    left: Spacing.md,
    right: Spacing.md,
    height: 1,
    backgroundColor: Colors.glassLightBorder,
  },
  title: {
    fontFamily: FontFamily.bold,
    letterSpacing: Typography.headlineMd.letterSpacing,
    color: Colors.onSurface,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    color: Colors.onSurfaceVariant,
    marginTop: Spacing.xs + 2,
  },
});

export default HomeMenuScreen;