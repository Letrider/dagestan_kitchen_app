# Yandex Ads Setup

## What is already wired in the app

- iOS-first App Open Ads scaffold for Capacitor
- local native plugin class `YandexAdsPlugin`
- frontend hook that preloads ads and shows them after splash / on resume
- safe fallback: if the SDK is not integrated yet, the app continues working without crashes

## Environment

Frontend `.env`:

- `VITE_YANDEX_APP_OPEN_ENABLED=true`
- `VITE_YANDEX_APP_OPEN_AD_UNIT_ID=`
- `VITE_YANDEX_APP_OPEN_TEST_MODE=false`
- `VITE_YANDEX_APP_OPEN_DEBUG=false`
- `VITE_YANDEX_APP_OPEN_MIN_INTERVAL_SECONDS=600`

For local testing you can either:

- set `VITE_YANDEX_APP_OPEN_TEST_MODE=true`
- or place the official demo app open unit into `VITE_YANDEX_APP_OPEN_AD_UNIT_ID`

The app also tracks native `app_open` impressions and clicks into the common monetization endpoint, so the App Open layer shows up in the same Redis counters as feed placements.

## iOS sync

1. Build frontend assets:

```bash
npm run build
```

2. Sync Capacitor iOS project:

```bash
npx cap sync ios
node scripts/register-ios-local-plugins.mjs
```

3. Install / refresh CocoaPods in `ios/App` after adding the Yandex SDK pod.

```bash
cd ios/App
pod install
```

4. Open Xcode and verify the project builds.

## Podfile

The project is prepared for adding:

```ruby
pod 'YandexMobileAds', '8.0.0'
```

If the pod is not installed yet, the plugin stays in no-op mode due to `#if canImport(YandexMobileAds)`.

## Recommended first ad unit

Start with App Open Ads only.

Why:

- lowest intrusion in your current UX
- officially supported by Yandex on iOS
- easiest path for Capacitor because the ad is fully native

## Suggested rollout

1. Test with `demo-appopenad-yandex`
2. Create a real App Open unit in Yandex Advertising Network
3. Replace the demo unit in `.env`
4. Keep the resume cooldown at `600` seconds or higher for a soft UX
5. Keep native sponsor cards in feeds as the main revenue surface
6. Add Yandex native feed ads later only after CTR data from sponsor slots is stable
