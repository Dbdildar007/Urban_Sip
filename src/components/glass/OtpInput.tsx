import React, {useRef, useState} from 'react';
import {Pressable, StyleSheet, TextInput, View} from 'react-native';
import {Colors, FontFamily} from '../../theme/designTokens';
import {sanitizeDigits} from '../../security/sanitize';
import {AppText} from './AppText';

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  boxSize?: number;
  hasError?: boolean;
  editable?: boolean;
  autoFocus?: boolean;
  testID?: string;
}

/**
 * Six glass boxes driven by ONE hidden TextInput, so paste, iOS one-time-code
 * QuickType and Android SMS autofill all work and backspace is natural.
 */
export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  onChange,
  length = 6,
  boxSize = 48,
  hasError,
  editable = true,
  autoFocus,
  testID = 'otp-input',
}) => {
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable
      onPress={() => ref.current?.focus()}
      accessibilityRole="none"
      testID={testID}
      style={styles.wrap}>
      <View style={styles.row} pointerEvents="none">
        {Array.from({length}, (_, i) => {
          const char = value[i];
          const active = focused && i === activeIndex && editable;
          return (
            <View
              key={i}
              testID={`${testID}-box-${i}`}
              style={[
                styles.box,
                {width: boxSize, height: boxSize + 10, borderRadius: boxSize / 2 + 5},
                char ? styles.boxFilled : null,
                active ? styles.boxActive : null,
                hasError ? styles.boxError : null,
              ]}>
              <AppText style={[styles.digit, {fontSize: Math.round(boxSize * 0.46)}]}>
                {char ?? (active ? '' : '•')}
              </AppText>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={ref}
        testID={`${testID}-field`}
        value={value}
        onChangeText={t => onChange(sanitizeDigits(t, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={editable}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        importantForAutofill="yes"
        maxLength={length}
        caretHidden
        contextMenuHidden={false}
        accessibilityLabel={`Enter ${length} digit verification code`}
        style={styles.hidden}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: {width: '100%'},
  row: {flexDirection: 'row', justifyContent: 'space-between'},
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(243,212,220,0.5)',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  boxFilled: {backgroundColor: 'rgba(255,255,255,0.85)', borderColor: Colors.primaryContainer},
  boxActive: {
    borderColor: Colors.secondary,
    backgroundColor: 'rgba(255,255,255,0.95)',
    shadowColor: Colors.secondary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 4,
  },
  boxError: {borderColor: Colors.error},
  digit: {
    fontFamily: FontFamily.semiBold,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  hidden: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.02,
    color: 'transparent',
  },
});
