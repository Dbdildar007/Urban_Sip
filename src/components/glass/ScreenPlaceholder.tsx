import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors, Radii, Spacing, Typography} from '../../theme/designTokens';
import {useResponsive} from '../../theme/responsive';
import {Icon} from '../icons/Icon';
import {AppText} from './AppText';
import {GlassSurface} from './GlassSurface';

export interface ScreenPlaceholderProps {
  name: string;
  /** Reserve room for the floating glass dock (tab screens). */
  inTabs?: boolean;
  showBack?: boolean;
}

/** "Hello <ScreenName>" shell, wrapped in the responsive liquid-glass theme. */
export const ScreenPlaceholder: React.FC<ScreenPlaceholderProps> = ({name, inTabs, showBack}) => {
  const insets = useSafeAreaInsets();
  const {maxContentWidth, horizontalMargin, moderateScale} = useResponsive();
  const navigation = useNavigation();

  return (
    <View testID={`screen-${name}`} style={styles.root}>
      <LinearGradient
        colors={[Colors.surface, Colors.surfaceContainer, Colors.secondaryContainer]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.orb, styles.orbTop]} />
      <View style={[styles.orb, styles.orbBottom]} />
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + Spacing.md,
            paddingBottom: (inTabs ? Spacing.bottomDockClearance : 0) + insets.bottom + Spacing.md,
            paddingHorizontal: horizontalMargin,
          },
        ]}>
        {showBack && navigation.canGoBack() ? (
          <Pressable
            testID="back-button"
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={styles.back}>
            <GlassSurface borderRadius={Radii.full} blurAmount={12}>
              <View style={styles.backInner}>
                <Icon name="arrow-left" size={20} color={Colors.primary} />
              </View>
            </GlassSurface>
          </Pressable>
        ) : null}
        <View style={styles.center}>
          <GlassSurface style={{width: Math.min(maxContentWidth - horizontalMargin * 2, 420)}}>
            <View style={styles.card}>
              <AppText
                accessibilityRole="header"
                style={[
                  Typography.headlineMd,
                  {color: Colors.onSurface, fontSize: moderateScale(22)},
                ]}>
                {`Hello ${name}`}
              </AppText>
            </View>
          </GlassSurface>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: Colors.surface},
  content: {flex: 1},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  card: {padding: 32, alignItems: 'center'},
  back: {alignSelf: 'flex-start'},
  backInner: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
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
