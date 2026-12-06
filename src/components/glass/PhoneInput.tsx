import React from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import {Colors, FontFamily, Radii, Typography} from '../../theme/designTokens';
import {formatIndianMobile, toTenDigitMobile} from '../../security/sanitize';
import {AppText} from './AppText';

export interface PhoneInputProps {
  value: string;
  onChange: (digits: string) => void;
  onFocus?: () => void;
  onSubmit?: () => void;
  hasError?: boolean;
  editable?: boolean;
  testID?: string;
}

/** Recessed glass pill with a fixed 🇮🇳 +91 chip. Handles paste of "+91 98765 43210". */
export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  onFocus,
  onSubmit,
  hasError,
  editable = true,
  testID = 'phone-input',
}) => {
  const [focused, setFocused] = React.useState(false);
  return (
    <View
      style={[
        styles.pill,
        focused && styles.pillFocused,
        hasError && styles.pillError,
        !editable && styles.disabled,
      ]}>
      <View style={styles.chip} accessible accessibilityLabel="India country code plus 91">
        <AppText style={styles.flag}>🇮🇳</AppText>
        <AppText style={[Typography.labelLg, styles.code]}>+91</AppText>
      </View>
      <TextInput
        testID={testID}
        value={formatIndianMobile(value)}
        onChangeText={t => onChange(toTenDigitMobile(t))}
        onFocus={() => {
          setFocused(true);
          onFocus?.();
        }}
        onBlur={() => setFocused(false)}
        onSubmitEditing={onSubmit}
        editable={editable}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        importantForAutofill="yes"
        returnKeyType="done"
        maxLength={11}
        placeholder="98765 43210"
        placeholderTextColor={Colors.outline}
        selectionColor={Colors.primary}
        accessibilityLabel="Mobile number"
        style={styles.input}
        maxFontSizeMultiplier={1.2}
      />
    </View>
  );
};

const styles = StyleSheet.create({
pill: {
  flexDirection: 'row',
  alignItems: 'center',
  height: 60,
  borderRadius: Radii.full,
  paddingHorizontal: 8,
  backgroundColor: Colors.surfaceContainerLow,
  borderWidth: 1.5,
  borderColor: Colors.outlineVariant,
},
pillFocused: {
  borderColor: Colors.primary,
  backgroundColor: Colors.surface,
},
pillError: {borderColor: Colors.error},
disabled: {opacity: 0.6},
chip: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  height: 46,
  paddingHorizontal: 14,
  borderRadius: Radii.full,
  backgroundColor: Colors.surface,
},
  flag: {fontSize: 22},
  code: {color: Colors.onSurface},
  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 14,
    fontFamily: FontFamily.medium,
    fontSize: 20,
    letterSpacing: 0.5,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
});
