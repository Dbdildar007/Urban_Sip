import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {Colors, Radii, Typography} from '../../theme/designTokens';
import {Icon} from '../icons/Icon';
import {AppText} from './AppText';
import {GlassSurface} from './GlassSurface';

export interface QuantityStepperProps {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  min?: number;
  max?: number;
  testID?: string;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  onIncrement,
  onDecrement,
  min = 0,
  max = 20,
  testID = 'quantity-stepper',
}) => {
  const canDec = value > min;
  const canInc = value < max;
  return (
    <GlassSurface testID={testID} borderRadius={Radii.full} blurAmount={12}>
      <View style={styles.row}>
        <Pressable
          testID={`${testID}-dec`}
          accessibilityRole="button"
          accessibilityLabel="Decrease quantity"
          disabled={!canDec}
          hitSlop={8}
          onPress={onDecrement}
          style={[styles.btn, !canDec && styles.disabled]}>
          <Icon name="minus" size={18} color={Colors.primary} strokeWidth={2.4} />
        </Pressable>
        <AppText
          testID={`${testID}-value`}
          accessibilityLiveRegion="polite"
          style={[Typography.numericPrice, styles.value]}>
          {value}
        </AppText>
        <Pressable
          testID={`${testID}-inc`}
          accessibilityRole="button"
          accessibilityLabel="Increase quantity"
          disabled={!canInc}
          hitSlop={8}
          onPress={onIncrement}
          style={[styles.btn, !canInc && styles.disabled]}>
          <Icon name="plus" size={18} color={Colors.primary} strokeWidth={2.4} />
        </Pressable>
      </View>
    </GlassSurface>
  );
};

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', height: 36, paddingHorizontal: 12},
  btn: {width: 28, height: 28, alignItems: 'center', justifyContent: 'center'},
  disabled: {opacity: 0.3},
  value: {minWidth: 28, textAlign: 'center', color: Colors.onSurface},
});
