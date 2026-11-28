import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../../navigation/types';

const Palette = {
  surface: '#FBF3F5',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F8ECEF',
  surfaceHigh: '#EAD5DC',
  onSurface: '#240A12',
  onSurfaceVariant: '#4A3A40',
  inverseOnSurface: '#FBF3F5',
  outline: '#7A5C66',
  outlineVariant: '#D9B8C2',
  primary: '#7A1F3D',
  onPrimary: '#FFFFFF',
  primaryContainer: '#D98A9B',
  onPrimaryContainer: '#240A12',
  secondary: '#A83D5A',
  secondaryContainer: '#F3D4DC',
  onSecondaryContainer: '#4A1020',
  tertiary: '#4A1020',
  tertiaryContainer: '#E7B4C0',
  onTertiaryContainer: '#240A12',
  deepEspresso: '#240A12',
  midBurgundy: '#4A1020',
  charcoalMauve: '#4A3A40',
  glassLightBg: 'rgba(255, 251, 252, 0.76)',
  glassLightBorder: 'rgba(255, 255, 255, 0.85)',
  glassDarkBg: 'rgba(36, 10, 18, 0.56)',
  glassDarkBorder: 'rgba(217, 138, 155, 0.35)',
} as const;

const Fonts = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semiBold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
  extraBold: 'PlusJakartaSans-ExtraBold',
} as const;

interface PrivilegeItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  code: string;
  meta: string;
  isGold: boolean;
}

interface FeatureTileItem {
  id: string;
  title: string;
  subtitle: string;
  glyph: string;
}

const PRIVILEGES: PrivilegeItem[] = [
  {
    id: 'welcome-gift',
    badge: 'WELCOME GIFT',
    title: '₹150 OFF',
    subtitle: 'On your first signature tasting & cellar order',
    code: 'SIPWELCOME',
    meta: 'Auto-applied',
    isGold: true,
  },
  {
    id: 'chef-treat',
    badge: "CHEF'S TREAT",
    title: 'Free Artisanal Dessert',
    subtitle: 'Handcrafted lounge pairing on orders above ₹499',
    code: 'SWEETLOUNGE',
    meta: 'Min ₹499',
    isGold: false,
  },
  {
    id: 'vip-rewards',
    badge: 'CELLAR PRIVILEGE',
    title: '2X Lounge Rewards',
    subtitle: 'Earn double loyalty points on dine-in & delivery',
    code: 'URBANSIP2X',
    meta: 'VIP Tier',
    isGold: true,
  },
];

const FEATURES: FeatureTileItem[] = [
  {
    id: 'small-batch',
    title: 'Small-Batch Crafted',
    subtitle: 'Retains cellar aroma',
    glyph: '🍷',
  },
  {
    id: 'live-kitchen',
    title: 'Live Kitchen & Bar',
    subtitle: 'Real-time prep status',
    glyph: '🔥',
  },
  {
    id: 'fast-dispatch',
    title: '30-Min Dispatch',
    subtitle: 'Piping hot delivery',
    glyph: '⚡',
  },
  {
    id: 'priority-table',
    title: 'Priority Table Booking',
    subtitle: 'Lounge & dining access',
    glyph: '👑',
  },
];

const WelcomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [selectedCode, setSelectedCode] = useState<string>(PRIVILEGES[0].code);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [fadeAnim]);

  const metrics = useMemo(() => {
    const safeWidth = Math.max(width, 320);
    const safeHeight = Math.max(height, 480);
    const isTablet = Math.min(safeWidth, safeHeight) >= 600;
    const isSmall = Math.min(safeWidth, safeHeight) < 365;
    const maxWidth = isTablet ? 520 : safeWidth;
    const hPad = isTablet ? 24 : isSmall ? 14 : 16;
    const innerWidth = maxWidth - hPad * 2;
    const scale = Math.min(Math.max(innerWidth / 358, 0.85), 1.2);
    const cardWidth = Math.min(Math.round(innerWidth * 0.84), 330);
    const heroHeight = Math.round(Math.min(Math.max(safeHeight * 0.24, 150), 210));
    const tileWidth = isSmall ? innerWidth : (innerWidth - 10) / 2;

    return {
      safeWidth,
      safeHeight,
      isSmall,
      maxWidth,
      hPad,
      scale,
      cardWidth,
      heroHeight,
      tileWidth,
    };
  }, [width, height]);

  const handleGoHome = useCallback(() => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs', params: { screen: 'HomeMenu' } }],
    });
  }, [navigation]);

  const handleMobileLogin = useCallback(() => {
    navigation.navigate('MobileOtpLogin');
  }, [navigation]);

  return (
    <View testID="welcome-screen" style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Soft Liquid Glass Ambient Background */}
      <LinearGradient
        colors={[Palette.deepEspresso, Palette.midBurgundy, Palette.surfaceLow, Palette.surface]}
        locations={[0, 0.22, 0.42, 1]}
        style={StyleSheet.absoluteFill}
      />

      <Svg
        style={StyleSheet.absoluteFill}
        width={metrics.safeWidth}
        height={metrics.safeHeight}
        pointerEvents="none">
        <Defs>
          <RadialGradient id="roseBlob" cx="18%" cy="48%" rx="55%" ry="32%">
            <Stop offset="0" stopColor={Palette.primaryContainer} stopOpacity={0.34} />
            <Stop offset="1" stopColor={Palette.surface} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="berryBlob" cx="85%" cy="62%" rx="50%" ry="30%">
            <Stop offset="0" stopColor={Palette.secondary} stopOpacity={0.22} />
            <Stop offset="1" stopColor={Palette.surface} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse
          cx={metrics.safeWidth * 0.18}
          cy={metrics.safeHeight * 0.48}
          rx={metrics.safeWidth * 0.55}
          ry={metrics.safeHeight * 0.32}
          fill="url(#roseBlob)"
        />
        <Ellipse
          cx={metrics.safeWidth * 0.85}
          cy={metrics.safeHeight * 0.62}
          rx={metrics.safeWidth * 0.5}
          ry={metrics.safeHeight * 0.3}
          fill="url(#berryBlob)"
        />
      </Svg>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}>
        <Animated.View
          style={[
            styles.contentColumn,
            {
              width: metrics.maxWidth,
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [14, 0],
                  }),
                },
              ],
            },
          ]}>
          {/* Top Lounge Header Banner + Glass Pills */}
          <View
            style={[
              styles.heroSection,
              {
                height: metrics.heroHeight + insets.top,
                paddingTop: insets.top + 10,
                paddingHorizontal: metrics.hPad,
              },
            ]}>
            <LinearGradient
              colors={[Palette.deepEspresso, Palette.midBurgundy, Palette.primary, Palette.surface]}
              locations={[0, 0.45, 0.78, 1]}
              style={StyleSheet.absoluteFill}
            />

            <Svg
              style={StyleSheet.absoluteFill}
              width={metrics.safeWidth}
              height={metrics.heroHeight + insets.top}
              pointerEvents="none">
              <Circle
                cx={metrics.safeWidth * 0.5}
                cy={(metrics.heroHeight + insets.top) * 0.52}
                r={Math.min(metrics.safeWidth, metrics.heroHeight) * 0.42}
                fill="none"
                stroke="rgba(217, 138, 155, 0.24)"
                strokeWidth={1}
              />
              <Circle
                cx={metrics.safeWidth * 0.5}
                cy={(metrics.heroHeight + insets.top) * 0.52}
                r={Math.min(metrics.safeWidth, metrics.heroHeight) * 0.26}
                fill="rgba(217, 138, 155, 0.12)"
              />
            </Svg>

            <View style={styles.topRow}>
              <View style={styles.darkGlassPill} testID="welcome-est-pill">
                <Text
                  numberOfLines={1}
                  style={[styles.darkPillText, { fontSize: Math.round(10.5 * metrics.scale) }]}>
                  ✦ EST. 2021 • THE CRAFT CELLAR
                </Text>
              </View>

              <Pressable
                testID="welcome-skip-btn"
                accessibilityRole="button"
                accessibilityLabel="Skip welcome"
                onPress={handleGoHome}
                style={({ pressed }) => [styles.darkGlassPill, pressed && styles.pressed]}>
                <Text style={[styles.darkPillText, { fontSize: Math.round(11.5 * metrics.scale) }]}>
                  Skip →
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Overlapping Glass Brand Emblem */}
          <View style={styles.emblemWrapper}>
            <View style={styles.glassEmblemOuter}>
              <LinearGradient
                colors={[Palette.primary, Palette.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.emblemInner}>
                <Text style={[styles.emblemEmoji, { fontSize: Math.round(24 * metrics.scale) }]}>
                  🍸
                </Text>
              </LinearGradient>
            </View>
            <View style={styles.emblemSparkle}>
              <Text style={styles.emblemSparkleText}>✦</Text>
            </View>
          </View>

          {/* Brand Title & Rating Pill */}
          <View style={[styles.sectionPad, { paddingHorizontal: metrics.hPad }]}>
            <View style={styles.kickerRow}>
              <View style={styles.hairline} />
              <Text style={[styles.kickerText, { fontSize: Math.round(10.5 * metrics.scale) }]}>
                NOCTURNAL LOUNGE & DINING
              </Text>
              <View style={styles.hairline} />
            </View>

            <Text
              testID="welcome-brand-title"
              accessibilityRole="header"
              style={[
                styles.brandTitle,
                {
                  fontSize: Math.round(32 * metrics.scale),
                  lineHeight: Math.round(38 * metrics.scale),
                },
              ]}>
              URBAN SIP
            </Text>

            <Text
              style={[
                styles.subtitle,
                {
                  fontSize: Math.round(14 * metrics.scale),
                  lineHeight: Math.round(20 * metrics.scale),
                },
              ]}>
              Where craft mixology meets slow-simmered artisanal plates and effortless hospitality.
            </Text>

            <View style={styles.ratingPill} testID="welcome-rating-pill">
              <View style={styles.avatarDotGroup}>
                <View style={[styles.avatarDot, { backgroundColor: Palette.primary }]} />
                <View
                  style={[
                    styles.avatarDot,
                    styles.avatarDotOverlap,
                    { backgroundColor: Palette.secondary },
                  ]}
                />
                <View
                  style={[
                    styles.avatarDot,
                    styles.avatarDotOverlap,
                    { backgroundColor: Palette.charcoalMauve },
                  ]}
                />
              </View>
              <Text style={[styles.ratingText, { fontSize: Math.round(12 * metrics.scale) }]}>
                ★ 4.9 (42k+ Lounge Patrons)
              </Text>
            </View>
          </View>

          {/* First-Time Guest Privileges Horizontal Glass Cards */}
          <View style={[styles.privilegesBlock, { paddingLeft: metrics.hPad }]}>
            <View style={[styles.sectionLabelRow, { paddingRight: metrics.hPad }]}>
              <Text style={[styles.sectionLabel, { fontSize: Math.round(10.5 * metrics.scale) }]}>
                FIRST-TIME GUEST PRIVILEGES
              </Text>
              <Text style={[styles.swipeLabel, { fontSize: Math.round(11 * metrics.scale) }]}>
                Swipe to reveal
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: metrics.hPad }}>
              {PRIVILEGES.map(perk => {
                const active = selectedCode === perk.code;
                return (
                  <Pressable
                    key={perk.id}
                    testID={`privilege-card-${perk.id}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setSelectedCode(perk.code)}
                    style={[
                      styles.glassCard,
                      { width: metrics.cardWidth },
                      active ? styles.glassCardSelected : styles.glassCardNormal,
                    ]}>
                    <View style={styles.glassTopHighlight} />
                    <View style={styles.perkHeader}>
                      <View
                        style={[
                          styles.perkBadge,
                          {
                            backgroundColor: perk.isGold
                              ? Palette.tertiaryContainer
                              : Palette.secondaryContainer,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.perkBadgeText,
                            {
                              fontSize: Math.round(9.5 * metrics.scale),
                              color: perk.isGold
                                ? Palette.onTertiaryContainer
                                : Palette.onSecondaryContainer,
                            },
                          ]}>
                          {perk.badge}
                        </Text>
                      </View>
                      <View style={[styles.perkDot, active && styles.perkDotActive]}>
                        <Text style={[styles.perkDotGlyph, active && styles.perkDotGlyphActive]}>
                          {active ? '✓' : '★'}
                        </Text>
                      </View>
                    </View>

                    <Text
                      numberOfLines={1}
                      style={[
                        styles.perkTitle,
                        {
                          fontSize: Math.round(21 * metrics.scale),
                          lineHeight: Math.round(26 * metrics.scale),
                        },
                      ]}>
                      {perk.title}
                    </Text>

                    <Text
                      numberOfLines={2}
                      style={[
                        styles.perkSubtitle,
                        {
                          fontSize: Math.round(12.5 * metrics.scale),
                          lineHeight: Math.round(17 * metrics.scale),
                        },
                      ]}>
                      {perk.subtitle}
                    </Text>

                    <View style={styles.perkFooter}>
                      <View style={styles.codeBox}>
                        <Text style={[styles.codeText, { fontSize: Math.round(10 * metrics.scale) }]}>
                          {perk.code}
                        </Text>
                      </View>
                      <Text style={[styles.perkMeta, { fontSize: Math.round(10.5 * metrics.scale) }]}>
                        {active ? 'Selected' : perk.meta}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* 2-Column Responsive Glass Feature Tiles */}
          <View
            testID="welcome-feature-grid"
            style={[
              styles.featureGrid,
              {
                paddingHorizontal: metrics.hPad,
                flexDirection: metrics.isSmall ? 'column' : 'row',
                flexWrap: metrics.isSmall ? 'nowrap' : 'wrap',
              },
            ]}>
            {FEATURES.map(feat => (
              <View
                key={feat.id}
                testID={`welcome-feature-${feat.id}`}
                style={[styles.featureTile, { width: metrics.tileWidth }]}>
                <View style={styles.glassTopHighlight} />
                <View style={styles.featureIconWrap}>
                  <Text style={styles.featureGlyph}>{feat.glyph}</Text>
                </View>
                <View style={styles.featureTextWrap}>
                  <Text
                    numberOfLines={1}
                    style={[styles.featureTitle, { fontSize: Math.round(12.5 * metrics.scale) }]}>
                    {feat.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.featureSub, { fontSize: Math.round(11 * metrics.scale) }]}>
                    {feat.subtitle}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Primary & Secondary Action Buttons */}
          <View style={[styles.actionsWrap, { paddingHorizontal: metrics.hPad }]}>
            <Pressable
              testID="welcome-explore-cta"
              accessibilityRole="button"
              accessibilityLabel="Explore Menu and Order"
              onPress={handleGoHome}
              style={({ pressed }) => [styles.primaryBtnShadow, pressed && styles.pressed]}>
              <LinearGradient
                colors={[Palette.deepEspresso, Palette.primary, Palette.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryBtn}>
                <View style={styles.glassTopHighlight} />
                <Text style={[styles.primaryBtnText, { fontSize: Math.round(14.5 * metrics.scale) }]}>
                  Explore Menu & Order
                </Text>
                <View style={styles.primaryArrowCircle}>
                  <Text style={styles.primaryArrowText}>→</Text>
                </View>
              </LinearGradient>
            </Pressable>

            <Pressable
              testID="welcome-mobile-signin-btn"
              accessibilityRole="button"
              accessibilityLabel="Sign In with Mobile Number"
              onPress={handleMobileLogin}
              style={({ pressed }) => [styles.secondaryGlassBtn, pressed && styles.pressed]}>
              <View style={styles.glassTopHighlight} />
              <Text style={[styles.secondaryBtnText, { fontSize: Math.round(14 * metrics.scale) }]}>
                📱  Sign In with Mobile (+91)
              </Text>
            </Pressable>

            <Pressable
              testID="welcome-guest-locations-btn"
              accessibilityRole="button"
              accessibilityLabel="Continue as Guest and Browse Locations"
              onPress={handleGoHome}
              hitSlop={8}
              style={styles.guestAction}>
              <Text style={[styles.guestText, { fontSize: Math.round(12.5 * metrics.scale) }]}>
                Continue as Guest & Browse Locations
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.surface,
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  contentColumn: {
    alignItems: 'center',
  },
  heroSection: {
    width: '100%',
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 4,
  },
  darkGlassPill: {
    backgroundColor: Palette.glassDarkBg,
    borderColor: Palette.glassDarkBorder,
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  darkPillText: {
    fontFamily: Fonts.semiBold,
    color: Palette.inverseOnSurface,
    letterSpacing: 0.5,
  },
  emblemWrapper: {
    marginTop: -34,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  glassEmblemOuter: {
    width: 68,
    height: 68,
    borderRadius: 9999,
    padding: 4,
    backgroundColor: Palette.glassLightBg,
    borderWidth: 1,
    borderColor: Palette.glassLightBorder,
    elevation: 6,
  },
  emblemInner: {
    flex: 1,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemEmoji: {
    color: Palette.onPrimary,
  },
  emblemSparkle: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 9999,
    backgroundColor: Palette.tertiaryContainer,
    borderWidth: 1.5,
    borderColor: Palette.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemSparkleText: {
    fontFamily: Fonts.bold,
    fontSize: 10,
    color: Palette.onTertiaryContainer,
  },
  sectionPad: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  hairline: {
    width: 22,
    height: 1,
    backgroundColor: Palette.outlineVariant,
  },
  kickerText: {
    fontFamily: Fonts.semiBold,
    color: Palette.secondary,
    letterSpacing: 1.2,
  },
  brandTitle: {
    fontFamily: Fonts.extraBold,
    color: Palette.onSurface,
    letterSpacing: 1,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.regular,
    color: Palette.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 6,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9999,
    backgroundColor: Palette.glassLightBg,
    borderWidth: 1,
    borderColor: Palette.glassLightBorder,
  },
  avatarDotGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarDot: {
    width: 18,
    height: 18,
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: Palette.surfaceLowest,
  },
  avatarDotOverlap: {
    marginLeft: -6,
  },
  ratingText: {
    fontFamily: Fonts.bold,
    color: Palette.onSurface,
    fontVariant: ['tabular-nums'],
  },
  privilegesBlock: {
    width: '100%',
    marginTop: 18,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionLabel: {
    fontFamily: Fonts.semiBold,
    color: Palette.onSurfaceVariant,
    letterSpacing: 1,
  },
  swipeLabel: {
    fontFamily: Fonts.medium,
    color: Palette.primary,
  },
  glassCard: {
    marginRight: 10,
    padding: 14,
    borderRadius: 24,
    backgroundColor: Palette.glassLightBg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  glassCardSelected: {
    borderColor: Palette.primary,
  },
  glassCardNormal: {
    borderColor: Palette.glassLightBorder,
  },
  glassTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  perkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  perkBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  perkBadgeText: {
    fontFamily: Fonts.bold,
    letterSpacing: 0.6,
  },
  perkDot: {
    width: 22,
    height: 22,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    backgroundColor: Palette.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkDotActive: {
    backgroundColor: Palette.primary,
    borderColor: Palette.primary,
  },
  perkDotGlyph: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Palette.outline,
  },
  perkDotGlyphActive: {
    color: Palette.onPrimary,
  },
  perkTitle: {
    fontFamily: Fonts.extraBold,
    color: Palette.onSurface,
    fontVariant: ['tabular-nums'],
  },
  perkSubtitle: {
    fontFamily: Fonts.regular,
    color: Palette.onSurfaceVariant,
    marginTop: 4,
  },
  perkFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.outlineVariant,
  },
  codeBox: {
    backgroundColor: Palette.surfaceHigh,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
  },
  codeText: {
    fontFamily: Fonts.bold,
    color: Palette.onSurface,
    letterSpacing: 0.7,
  },
  perkMeta: {
    fontFamily: Fonts.semiBold,
    color: Palette.primary,
  },
  featureGrid: {
    width: '100%',
    marginTop: 14,
    gap: 10,
  },
  featureTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: Palette.glassLightBg,
    borderWidth: 1,
    borderColor: Palette.glassLightBorder,
    overflow: 'hidden',
    position: 'relative',
  },
  featureIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: Palette.surfaceLowest,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureGlyph: {
    fontSize: 15,
  },
  featureTextWrap: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: Fonts.bold,
    color: Palette.onSurface,
  },
  featureSub: {
    fontFamily: Fonts.regular,
    color: Palette.onSurfaceVariant,
    marginTop: 1,
  },
  actionsWrap: {
    width: '100%',
    marginTop: 16,
    gap: 10,
  },
  primaryBtnShadow: {
    borderRadius: 9999,
    overflow: 'hidden',
    elevation: 6,
  },
  primaryBtn: {
    minHeight: 54,
    borderRadius: 9999,
    paddingLeft: 20,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  primaryBtnText: {
    fontFamily: Fonts.bold,
    color: Palette.onPrimary,
  },
  primaryArrowCircle: {
    width: 38,
    height: 38,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryArrowText: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Palette.onPrimary,
  },
  secondaryGlassBtn: {
    minHeight: 50,
    borderRadius: 9999,
    backgroundColor: Palette.glassLightBg,
    borderWidth: 1,
    borderColor: Palette.glassLightBorder,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  secondaryBtnText: {
    fontFamily: Fonts.semiBold,
    color: Palette.onSurface,
  },
  guestAction: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  guestText: {
    fontFamily: Fonts.medium,
    color: Palette.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.92,
  },
});

export default WelcomeScreen;