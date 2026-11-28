# Urban Sip: Artisan Kitchen & Lounge (React Native CLI)

Production-grade React Native CLI app (iOS + Android), TypeScript `strict`, functional components only,
styled in Liquid Glass / glassmorphism from `DESIGN.md`.

Implemented in full: **SplashScreen**, **WelcomeScreen**. Every other screen is a wired
`Hello <ScreenName>` placeholder inside the responsive glass theme.

## Prerequisites
- Node >= 22.11, JDK 17, Android Studio (SDK 36/37 + emulator), Xcode 16+ & CocoaPods (macOS), Ruby 3.x + Bundler
- RN environment setup: https://reactnative.dev/docs/set-up-your-development-environment

## Run locally
```bash
npm install
# iOS only (macOS)
bundle install && cd ios && bundle exec pod install && cd ..

npm start                       # Metro (add -- --reset-cache after changing .env.* files)
npm run android                 # APP_ENV=development
npm run ios                     # APP_ENV=development
npm run android:staging         # APP_ENV=staging
```
Environment files: `.env.development`, `.env.staging`, `.env.production` (committed templates, **no secrets**).
`APP_ENV` picks the file at build time (react-native-dotenv).

## Quality gates
```bash
npm run verify        # typecheck + lint + jest with coverage thresholds
npm run typecheck | lint | format:check | test | test:coverage | audit:prod
```
## E2E (Detox)
```bash
npm run e2e:build:android && npm run e2e:test:android   # needs AVD named Pixel_7_API_34
npm run e2e:build:ios     && npm run e2e:test:ios       # needs applesimutils (brew tap wix/brew && brew install applesimutils)
```
Start Metro (`npm start`) in another terminal for debug builds.

## Before shipping
1. Replace `assets/images/welcome-bg.jpg` (generated placeholder) with licensed lounge photography.
2. Set real `API_BASE_URL` and, for staging/production, 2+ SPKI pins in `SSL_PINS`; then
   `npm i react-native-ssl-public-key-pinning && (cd ios && bundle exec pod install)`.
3. Create an Android release keystore; add CI secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEY_ALIAS`,
   `ANDROID_STORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `FIREBASE_APP_ID_ANDROID`, `FIREBASE_CLI_TOKEN`.
4. Set bundle id / app icons / iOS signing (Xcode) and App Store / Play listings.
5. Add crash reporting (e.g. Sentry) using `SENTRY_DSN` and a jailbreak/root-detection policy if required.

## Security model
- Tokens only in Keychain / Keystore (`src/security/secureStorage.ts`), device-bound, never AsyncStorage.
- HTTPS-only API client with timeout (`src/services/apiClient.ts`); pinning hook (`certificatePinning.ts`).
- Input sanitisation & validation, OTP rate limiter (cooldown, window cap, expiry, lockout).
- PII/secret masking logger; debug/info silenced in production.
- No secrets in source; Android `allowBackup=false`, cleartext only in debug; Gitleaks + `npm audit` + dependency review in CI.

## Folder structure
```
UrbanSip/
├── App.tsx                         # providers + NavigationContainer
├── index.js
├── assets/{fonts,images}
├── src/
│   ├── components/glass/           # GlassSurface, GlassButton, GlassPill, FloatingGlassTabBar,
│   │                               # QuantityStepper, ScreenPlaceholder, AppText, CocktailEmblem
│   ├── components/icons/Icon.tsx   # SVG icon set
│   ├── config/env.ts               # typed build-time config
│   ├── hooks/                      # useResponsive (in theme), useReduceMotion, useSplashBootstrap
│   ├── navigation/                 # RootNavigator, MainTabs, types
│   ├── screens/{splash,welcome,placeholders}/
│   ├── security/                   # sanitize, otpRateLimiter, logger, secureStorage, certificatePinning
│   ├── services/apiClient.ts
│   ├── store/cartStore.tsx         # cart reducer + context
│   └── theme/{designTokens,responsive}.ts
├── __tests__/                      # unit + integration tests
├── test-utils/renderWithProviders.tsx
├── e2e/                            # Detox specs + jest config
├── android/  ios/                  # native projects (fonts linked, Detox + release signing wired)
├── .github/workflows/ci-cd.yml     # full pipeline
├── .github/dependabot.yml  .gitleaks.toml
└── .env.{development,staging,production,test}
```
# Urban_Sip
