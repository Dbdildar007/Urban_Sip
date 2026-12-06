import React from 'react';
import {StyleSheet, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {Colors} from '../../theme/designTokens';

/** Soft rose gradient with two ambient orbs. Shared by every light "glass" screen. */
export const GlassBackdrop: React.FC = () => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="glass-backdrop">
    <LinearGradient
      colors={[Colors.surface, Colors.surfaceContainer, Colors.secondaryContainer]}
      style={StyleSheet.absoluteFill}
    />
    <View style={[styles.orb, styles.orbTop]} />
    <View style={[styles.orb, styles.orbBottom]} />
  </View>
);

const styles = StyleSheet.create({
  orb: {position: 'absolute', borderRadius: 999, opacity: 0.45},
  orbTop: {width: 260, height: 260, top: -80, right: -80, backgroundColor: Colors.primaryContainer},
  orbBottom: {
    width: 300,
    height: 300,
    bottom: -120,
    left: -100,
    backgroundColor: Colors.luminousGold,
    opacity: 0.25,
  },
});
