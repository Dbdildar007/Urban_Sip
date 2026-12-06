import React from 'react';
import {StyleSheet, View} from 'react-native';
import {Colors, Radii, Typography} from '../../theme/designTokens';
import {Icon} from '../icons/Icon';
import {AppText} from './AppText';

export const InlineMessage: React.FC<{
  message: string;
  tone?: 'error' | 'info';
  testID?: string;
}> = ({message, tone = 'error', testID = 'inline-message'}) => {
  const isError = tone === 'error';
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={[styles.box, isError ? styles.err : styles.info]}>
      <Icon
        name={isError ? 'alert' : 'shield'}
        size={18}
        color={isError ? Colors.error : Colors.primary}
      />
      <AppText
        style={[
          Typography.bodyMd,
          styles.text,
          {color: isError ? Colors.onErrorContainer : Colors.onSurface},
        ]}>
        {message}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: Radii.md,
  },
  err: {backgroundColor: 'rgba(255,218,214,0.8)'},
  info: {backgroundColor: 'rgba(243,212,220,0.7)'},
  text: {flex: 1},
});
