import React from 'react';
import {Platform, StyleProp, StyleSheet, View, ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {Colors, Radii} from '../../theme/designTokens';

type BlurComponent = React.ComponentType<{
  style?: StyleProp<ViewStyle>;
  blurType?: string;
  blurAmount?: number;
  reducedTransparencyFallbackColor?: string;
}>;

let BlurImpl: BlurComponent | null = null;
try {
  const mod = require('@react-native-community/blur');
  const candidate = mod?.BlurView;
  if (typeof candidate === 'function' || (typeof candidate === 'object' && candidate !== null)) {
    BlurImpl = candidate as BlurComponent;
  }
} catch {
  BlurImpl = null;
}


export interface GlassSurfaceProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  blurAmount?: number;
  variant?: 'light' | 'dark';
  testID?: string;
}

export const GlassSurface: React.FC<GlassSurfaceProps> = ({
  children,
  style,
  borderRadius = Radii.xl,
  blurAmount = 20,
  variant = 'light',
  testID,
}) => {
  const isLight = variant === 'light';
  const gradient = isLight
    ? [Colors.glassLightStart, Colors.glassLightEnd]
    : ['rgba(255,255,255,0.14)', 'rgba(255,255,255,0.04)'];

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          borderRadius,
          backgroundColor: isLight ? Colors.glassLightEnd : Colors.glassDarkFill,
          borderColor: isLight ? Colors.glassLightBorder : Colors.glassDarkBorder,
        },
        isLight ? styles.lightShadow : styles.darkShadow,
        style,
      ]}>
      {BlurImpl ? (
        <BlurImpl
          style={[StyleSheet.absoluteFill, {borderRadius}]}
          blurType={isLight ? 'light' : 'dark'}
          blurAmount={Platform.OS === 'android' ? Math.min(blurAmount, 16) : blurAmount}
          reducedTransparencyFallbackColor={
            isLight ? Colors.surfaceContainerLow : Colors.splashMidAmber
          }
        />
      ) : null}
      <LinearGradient
        pointerEvents="none"
        colors={gradient}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={[
          styles.specularTopLine,
          {backgroundColor: isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.4)'},
        ]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {overflow: 'hidden', borderWidth: 1, position: 'relative'},
  specularTopLine: {position: 'absolute', top: 0, left: 16, right: 16, height: 1.5, zIndex: 2},
  content: {zIndex: 3},
  lightShadow: {
    shadowColor: Colors.primaryContainer,
    shadowOffset: {width: 0, height: 14},
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 8,
  },
  darkShadow: {
    shadowColor: '#000000',
    shadowOffset: {width: 0, height: 18},
    shadowOpacity: 0.38,
    shadowRadius: 30,
    elevation: 10,
  },
});
