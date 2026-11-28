import React, {useCallback, useEffect, useMemo, useRef} from 'react';
import {Animated, Easing, StatusBar, StyleSheet, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {Defs, RadialGradient, Rect, Stop} from 'react-native-svg';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AppText} from '../../components/glass/AppText';
import {CocktailEmblem} from '../../components/glass/CocktailEmblem';
import {GlassPill} from '../../components/glass/GlassPill';
import {SplashDestination, useSplashBootstrap} from '../../hooks/useSplashBootstrap';
import {useReduceMotion} from '../../hooks/useReduceMotion';
import type {RootStackParamList} from '../../navigation/types';
import {Colors, FontFamily, Typography} from '../../theme/designTokens';
import {useResponsive} from '../../theme/responsive';

export const SPLASH_MIN_DURATION_MS = 3000;
const RING_SIZES = [1, 0.82, 0.6] as const;

export const SplashScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const {width, height, maxContentWidth, scale, moderateScale} = useResponsive();
  const reduceMotion = useReduceMotion();

  const emblem = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const sub = useRef(new Animated.Value(0)).current;
  const badge = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  const outer = Math.min(scale(190), 260);
  const barWidth = Math.round(Math.min(width, maxContentWidth) * 0.68);

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    const fade = (v: Animated.Value, delay: number) =>
      Animated.timing(v, {
        toValue: 1,
        duration: reduceMotion ? 1 : 650,
        delay: reduceMotion ? 0 : delay,
        easing: ease,
        useNativeDriver: true,
      });

    const intro = Animated.parallel([
      Animated.spring(emblem, {toValue: 1, friction: 7, tension: 40, useNativeDriver: true}),
      fade(title, 350),
      fade(sub, 550),
      fade(badge, 750),
    ]);
    const bar = Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 1 : SPLASH_MIN_DURATION_MS - 300,
      delay: reduceMotion ? 0 : 300,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    });
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    intro.start();
    bar.start();
    if (!reduceMotion) {
      loop.start();
    }
    return () => {
      intro.stop();
      bar.stop();
      loop.stop();
    };
  }, [reduceMotion, emblem, pulse, title, sub, badge, progress]);

  const onReady = useCallback(
    (destination: SplashDestination) => {
      console.log('SplashScreen: onReady', destination);
      navigation.reset({index: 0, routes: [{name: destination}]});
    },
    [navigation],
  );
  useSplashBootstrap(reduceMotion ? 800 : SPLASH_MIN_DURATION_MS, onReady);

  const rise = useMemo(
    () => (v: Animated.Value) => ({
      opacity: v,
      transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [14, 0]})}],
    }),
    [],
  );
  const pulseScale = pulse.interpolate({inputRange: [0, 1], outputRange: [1, 1.06]});
  const pulseOpacity = pulse.interpolate({inputRange: [0, 1], outputRange: [0.55, 1]});
  const barTranslate = progress.interpolate({inputRange: [0, 1], outputRange: [-barWidth, 0]});

  return (
    <View testID="splash-screen" style={styles.root} accessibilityLabel="Urban Sip is loading">
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[Colors.splashTopEspresso, '#1C1108', '#0B0F0D', Colors.splashBottomTeal]}
        locations={[0, 0.45, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Svg style={StyleSheet.absoluteFill} width={width} height={height} pointerEvents="none">
        <Defs>
          <RadialGradient id="amber" cx="50%" cy="46%" rx="75%" ry="38%" fx="50%" fy="46%">
            <Stop offset="0" stopColor="#8A5A12" stopOpacity={0.75} />
            <Stop offset="0.55" stopColor="#543A10" stopOpacity={0.4} />
            <Stop offset="1" stopColor="#241409" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#amber)" />
      </Svg>

      <View style={[styles.center, {paddingTop: insets.top, paddingBottom: insets.bottom + 140}]}>
        <Animated.View
          style={[
            styles.emblemWrap,
            {
              width: outer,
              height: outer,
              opacity: emblem,
              transform: [{scale: emblem.interpolate({inputRange: [0, 1], outputRange: [0.8, 1]})}],
            },
          ]}>
          {RING_SIZES.map((r, i) => (
            <Animated.View
              key={r}
              style={[
                styles.ring,
                {
                  width: outer * r,
                  height: outer * r,
                  borderRadius: outer,
                  borderColor: i === 0 ? 'rgba(232,137,43,0.35)' : 'rgba(255,255,255,0.14)',
                  transform: i === 0 ? [{scale: pulseScale}] : undefined,
                  opacity: i === 0 ? pulseOpacity : 1,
                },
              ]}
            />
          ))}
          <View
            style={[styles.core, {width: outer * 0.72, height: outer * 0.72, borderRadius: outer}]}>
            <LinearGradient
              colors={['#3A2A1E', '#120D0A', '#0F1A18']}
              locations={[0, 0.35, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.tealGlow} />
            <CocktailEmblem size={outer * 0.4} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.titleBlock, rise(title)]}>
          <AppText
            testID="splash-title"
            accessibilityRole="header"
            style={[styles.title, {fontSize: moderateScale(44), letterSpacing: moderateScale(10)}]}>
            URBAN{' '}
            <AppText
              style={[
                styles.title,
                styles.titleAccent,
                {fontSize: moderateScale(44), letterSpacing: moderateScale(10)},
              ]}>
              SIP
            </AppText>
          </AppText>
        </Animated.View>

        <Animated.View style={rise(sub)}>
          <AppText
            testID="splash-tagline"
            style={[Typography.labelLg, styles.tagline, {letterSpacing: moderateScale(5)}]}
            numberOfLines={1}
            adjustsFontSizeToFit>
            NOCTURNAL DINING & CRAFT CELLAR
          </AppText>
        </Animated.View>

        <Animated.View style={[styles.badgeWrap, rise(badge)]}>
          <GlassPill dot tone="dark" label="Downtown Quarter • Est. 2021" />
        </Animated.View>
      </View>

      <View style={[styles.footer, {bottom: insets.bottom + 28}]} pointerEvents="none">
        <View
          testID="splash-progress"
          accessibilityRole="progressbar"
          style={[styles.track, {width: barWidth}]}>
          <Animated.View
            style={{width: barWidth, height: 4, transform: [{translateX: barTranslate}]}}>
            <LinearGradient
              colors={[Colors.primaryContainer, '#C9B02A', '#FF7A1A']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
        <View style={styles.indicator} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: Colors.splashTopEspresso},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  emblemWrap: {alignItems: 'center', justifyContent: 'center'},
  ring: {position: 'absolute', borderWidth: 1},
  core: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    shadowColor: Colors.splashAmberGlow,
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: {width: 0, height: 0},
    elevation: 14,
  },
  tealGlow: {
    position: 'absolute',
    bottom: -10,
    width: '60%',
    height: 40,
    borderRadius: 40,
    backgroundColor: 'rgba(4,226,197,0.18)',
  },
  titleBlock: {marginTop: 44},
  title: {
    fontFamily: FontFamily.extraBold,
    color: '#FFF3E0',
    textAlign: 'center',
    textShadowColor: 'rgba(255,200,120,0.55)',
    textShadowRadius: 18,
    textShadowOffset: {width: 0, height: 0},
  },
  titleAccent: {color: '#FFD9A6'},
  tagline: {
    marginTop: 14,
    color: 'rgba(255,255,255,0.68)',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  badgeWrap: {marginTop: 28},
  footer: {position: 'absolute', left: 0, right: 0, alignItems: 'center'},
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  indicator: {
    marginTop: 44,
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});
