import React, {useCallback, useRef} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AppText} from '../../components/glass/AppText';
import {GlassBackdrop} from '../../components/glass/GlassBackdrop';
import {GlassButton} from '../../components/glass/GlassButton';
import {GlassLoader} from '../../components/glass/GlassLoader';
import {GlassPill} from '../../components/glass/GlassPill';
import {GlassSurface} from '../../components/glass/GlassSurface';
import {InlineMessage} from '../../components/glass/InlineMessage';
import {OtpInput} from '../../components/glass/OtpInput';
import {PhoneInput} from '../../components/glass/PhoneInput';
import {Icon} from '../../components/icons/Icon';
import {formatClock, useCountdown} from '../../hooks/useCountdown';
import {usePhoneOtpLogin} from '../../hooks/usePhoneOtpLogin';
import {requestPhoneHint} from '../../hooks/usePhoneHint';
import type {RootStackParamList} from '../../navigation/types';
import {OTP_LIMITS} from '../../security/otpSendGuard';
import {formatIndianMobile, normalizeIndianMobile} from '../../security/sanitize';
import {Colors, FontFamily, Radii, Typography} from '../../theme/designTokens';
import {useResponsive} from '../../theme/responsive';

const LOADER_TEXT = {
  sending: 'Sending OTP…',
  verifying: 'Verifying OTP…',
  syncing: 'Setting up your table…',
} as const;

 export const MobileOtpLoginScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const {maxContentWidth, horizontalMargin, moderateScale, width} = useResponsive();

  const {state, setPhone, setOtp, sendOtp, resend, verify, changeNumber} = usePhoneOtpLogin({
    onSuccess: () => navigation.reset({index: 0, routes: [{name: 'MainTabs'}]}),
  });

  const hintAsked = useRef(false);
  const onPhoneFocus = useCallback(async () => {
    // (4) First tap on an empty field: offer the device's phone numbers.
    if (hintAsked.current || state.phone) {
      return;
    }
    hintAsked.current = true;
    const picked = await requestPhoneHint();
    if (picked) {
      setPhone(picked);
    }
  }, [state.phone, setPhone]);

  const secondsLeft = useCountdown(state.resendAvailableAt);
  const limitSeconds = useCountdown(state.limitUntil ?? 0);
  const limited = state.limitUntil !== null && limitSeconds > 0;

  const busy = state.status !== 'idle';
  const phoneValid = normalizeIndianMobile(state.phone) !== null;
  const inOtp = state.step === 'otp';

  const cardWidth = Math.min(maxContentWidth - horizontalMargin * 2, 460);
  const innerWidth = cardWidth - 48;
  const boxSize = Math.max(38, Math.min(54, Math.floor((innerWidth - 5 * 8) / 6) - 10));
  const compact = width < 360;

  const minutesLeft = Math.max(1, Math.ceil(limitSeconds / 60));

  return (
    <View testID="screen-MobileOtpLoginScreen" style={styles.root}>
      <GlassBackdrop />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scroll,
            {paddingTop: insets.top + 16, paddingBottom: insets.bottom + 28},
          ]}>
          <Pressable
            testID="back-button"
            accessibilityRole="button"
            accessibilityLabel="Go back"
            disabled={busy}
            onPress={() => navigation.goBack()}
            style={[styles.back, {left: horizontalMargin}]}>
            <GlassSurface borderRadius={Radii.full} blurAmount={12}>
              <View style={styles.backInner}>
                <Icon name="arrow-left" size={20} color={Colors.primary} />
              </View>
            </GlassSurface>
          </Pressable>

          {/* Brand header */}
          <View style={styles.header}>
            <GlassPill size="sm" label="Artisan Kitchen & Lounge" icon="martini" />
            <View style={styles.emblemOuter}>
              <LinearGradient
                colors={[Colors.secondary, Colors.primary, Colors.tertiary]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1}}
                style={styles.emblemInner}>
                <Icon name="martini" size={38} color="#FFFFFF" strokeWidth={2} />
              </LinearGradient>
            </View>
            <AppText
              accessibilityRole="header"
              style={[
                Typography.displayLg,
                styles.brand,
                {fontSize: moderateScale(38), lineHeight: moderateScale(46)},
              ]}>
              URBAN SIP
            </AppText>
            <AppText style={[Typography.bodyLg, styles.tag]}>
              Nocturnal dining & craft cellar
            </AppText>
            <View style={styles.divider}>
              <View style={styles.line} />
              <View style={styles.diamond} />
              <View style={styles.line} />
            </View>
          </View>

          {/* Glass card */}
          <GlassSurface testID="login-card" style={{width: cardWidth}} borderRadius={Radii.xl}>
            <View style={styles.card}>
              <AppText
                accessibilityRole="header"
                style={[Typography.headlineMd, styles.cardTitle, {fontSize: moderateScale(24)}]}>
                {inOtp ? 'Enter the code' : 'Your table is waiting.'}
              </AppText>

              {inOtp ? (
                <View style={styles.sentRow}>
                  <AppText style={[Typography.bodyMd, styles.body]} testID="otp-sent-to">
                    {`We sent a 6-digit code to +91 ${formatIndianMobile(state.phone)}`}
                  </AppText>
                  <Pressable
                    testID="change-number"
                    accessibilityRole="button"
                    accessibilityLabel="Change mobile number"
                    onPress={changeNumber}
                    disabled={busy}
                    hitSlop={8}
                    style={styles.change}>
                    <Icon name="edit" size={14} color={Colors.primary} />
                    <AppText style={[Typography.labelLg, {color: Colors.primary}]}>Change</AppText>
                  </Pressable>
                </View>
              ) : (
                <AppText style={[Typography.bodyMd, styles.body]}>
                  Fresh plates, craft cocktails and a table whenever you want one. Sign in with your
                  mobile number to continue.
                </AppText>
              )}

              {!inOtp ? (
                <View style={styles.section} testID="phone-step">
                  <AppText style={[Typography.labelLg, styles.label]}>Mobile number</AppText>
                  <PhoneInput
                    value={state.phone}
                    onChange={setPhone}
                    onFocus={onPhoneFocus}
                    onSubmit={() => {
                      if (phoneValid) {
                        sendOtp(false);
                      }
                    }}
                    hasError={state.error?.kind === 'invalid_phone'}
                    editable={!busy}
                  />
                </View>
              ) : (
                <View style={styles.section} testID="otp-step">
                  <View style={styles.labelRow}>
                    <AppText style={[Typography.labelLg, styles.label]}>VERIFICATION CODE</AppText>
                    {secondsLeft > 0 ? (
                      <AppText
                        testID="resend-timer"
                        style={[styles.timer, {color: Colors.primary}]}>
                        {formatClock(secondsLeft)}
                      </AppText>
                    ) : null}
                  </View>
                  <OtpInput
                    value={state.otp}
                    onChange={setOtp}
                    boxSize={boxSize}
                    hasError={
                      state.error?.kind === 'invalid_code' ||
                      state.error?.kind === 'attempts_exceeded'
                    }
                    editable={!busy}
                    autoFocus
                  />
                </View>
              )}

              {state.error ? (
                <View style={styles.gap}>
                  <InlineMessage
                    message={
                      state.error.kind === 'rate_limited' && limited
                        ? `You’ve reached the limit of ${OTP_LIMITS.maxSendsPerWindow} OTPs for this number. Please try again after 1 hour (about ${minutesLeft} min left).`
                        : state.error.message
                    }
                  />
                </View>
              ) : null}

              <GlassButton
                testID="primary-cta"
                label={inOtp ? 'Verify & Continue' : 'Get OTP'}
                trailingIcon="arrow-right"
                onPress={() => {
                  if (inOtp) {
                    verify(state.otp);
                  } else {
                    sendOtp(false);
                  }
                }}
                disabled={busy || (inOtp ? state.otp.length !== 6 : !phoneValid || limited)}
                loading={false}
                style={styles.cta}
                height={compact ? 52 : 58}
              />

              {inOtp ? (
                <View style={styles.resendBlock}>
                  {limited ? (
                    <AppText testID="resend-limit" style={[Typography.bodyMd, styles.center]}>
                      OTP limit reached. Try again after 1 hour.
                    </AppText>
                  ) : (
                    <>
                      <Pressable
                        testID="resend-button"
                        accessibilityRole="button"
                        accessibilityState={{disabled: secondsLeft > 0 || busy}}
                        disabled={secondsLeft > 0 || busy}
                        onPress={() => {
                          resend();
                        }}
                        hitSlop={8}>
                        <AppText
                          style={[
                            Typography.titleMd,
                            {color: secondsLeft > 0 || busy ? Colors.outline : Colors.primary},
                          ]}>
                          {secondsLeft > 0
                            ? `Resend OTP in ${formatClock(secondsLeft)}`
                            : 'Resend OTP'}
                        </AppText>
                      </Pressable>
                      {state.sendsLeft !== null ? (
                        <AppText testID="resends-left" style={[Typography.labelMd, styles.hint]}>
                          {state.sendsLeft > 0
                            ? `${state.sendsLeft} resend${
                                state.sendsLeft === 1 ? '' : 's'
                              } left this hour`
                            : 'No resends left this hour'}
                        </AppText>
                      ) : null}
                    </>
                  )}
                </View>
              ) : null}

              <AppText style={[Typography.labelMd, styles.terms]}>
                By continuing, you agree to our Terms of Service & Privacy Policy.
              </AppText>
            </View>
          </GlassSurface>

          <View style={styles.footer}>
            <View style={styles.dots}>
              <View style={[styles.dot, !inOtp && styles.dotActive]} />
              <View style={[styles.dot, inOtp && styles.dotActive]} />
            </View>
            <AppText style={[Typography.labelMd, styles.est]}>
              EST. 2021 • CRAFTED WITH DEVOTION
            </AppText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {busy ? (
        <GlassLoader message={LOADER_TEXT[state.status as keyof typeof LOADER_TEXT]} />
      ) : null}
    </View>
  );
};

export default MobileOtpLoginScreen;

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: Colors.surface},
  flex: {flex: 1},
  scroll: {flexGrow: 1, alignItems: 'center', justifyContent: 'center'},
  back: {position: 'absolute', top: 0, zIndex: 5, marginTop: 8},
  backInner: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  header: {alignItems: 'center', marginBottom: 22, gap: 10, marginTop: 40},
  emblemOuter: {
    width: 104,
    height: 104,
    borderRadius: 52,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1.5,
    borderColor: Colors.glassLightBorder,
    shadowColor: Colors.primary,
    shadowOpacity: 0.22,
    shadowRadius: 22,
    shadowOffset: {width: 0, height: 12},
    elevation: 8,
  },
  emblemInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {color: Colors.primary, letterSpacing: 3, fontFamily: FontFamily.extraBold},
  tag: {color: Colors.onSurfaceVariant, letterSpacing: 0.6},
  divider: {flexDirection: 'row', alignItems: 'center', gap: 10},
  line: {width: 56, height: 1, backgroundColor: Colors.outlineVariant},
  diamond: {
    width: 8,
    height: 8,
    backgroundColor: Colors.primaryContainer,
    transform: [{rotate: '45deg'}],
  },
  card: {padding: 24},
  cardTitle: {color: Colors.onSurface, textAlign: 'center'},
  body: {color: Colors.onSurfaceVariant, textAlign: 'center', marginTop: 8, flexShrink: 1},
  sentRow: {alignItems: 'center'},
  change: {flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10},
  section: {marginTop: 22},
  label: {color: Colors.onSurfaceVariant, marginBottom: 10},
  labelRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  timer: {fontFamily: FontFamily.bold, fontSize: 15, fontVariant: ['tabular-nums']},
  gap: {marginTop: 14},
  cta: {marginTop: 20},
  resendBlock: {alignItems: 'center', marginTop: 16, gap: 4},
  center: {textAlign: 'center', color: Colors.onSurfaceVariant},
  hint: {color: Colors.outline},
  terms: {color: Colors.outline, textAlign: 'center', marginTop: 18},
  footer: {alignItems: 'center', marginTop: 26, gap: 10},
  dots: {flexDirection: 'row', gap: 6},
  dot: {width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.outlineVariant},
  dotActive: {backgroundColor: Colors.primary},
  est: {color: Colors.outline, letterSpacing: 1.4},
});
