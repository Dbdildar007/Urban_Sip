import React from 'react';
import {Text, TextProps} from 'react-native';
import {Typography} from '../../theme/designTokens';

/** Text with the brand font and a cap on OS font scaling so glass layouts never break. */
export const AppText: React.FC<TextProps> = ({style, maxFontSizeMultiplier = 1.25, ...rest}) => (
  <Text
    maxFontSizeMultiplier={maxFontSizeMultiplier}
    style={[{fontFamily: Typography.fontFamily}, style]}
    {...rest}
  />
);
