# Yandex Ads Setup

## What is already wired in the app

- iOS-first App Open Ads scaffold for Capacitor
- local native plugin class `YandexAdsPlugin`
- frontend hook that preloads ads and shows them after splash / on resume
- safe fallback: if the SDK is not integrated yet, the app continues working without crashes

## Environment

Frontend `.env`:

- `VITE_YANDEX_HOME_FEED_BANNER_ENABLED=true`
- `VITE_YANDEX_HOME_FEED_BANNER_AD_UNIT_ID=`
- `VITE_YANDEX_HOME_FEED_BANNER_TEST_MODE=false`
- `VITE_YANDEX_HOME_FEED_BANNER_MAX_HEIGHT=180`
- `VITE_YANDEX_APP_OPEN_ENABLED=true`
- `VITE_YANDEX_APP_OPEN_AD_UNIT_ID=`
- `VITE_YANDEX_APP_OPEN_TEST_MODE=false`
- `VITE_YANDEX_APP_OPEN_DEBUG=false`
- `VITE_YANDEX_APP_OPEN_MIN_INTERVAL_SECONDS=600`

For local testing you can either:

- set `VITE_YANDEX_HOME_FEED_BANNER_TEST_MODE=true` for inline banner testing
- set `VITE_YANDEX_APP_OPEN_TEST_MODE=true` for splash / resume testing
- or place the real unit IDs from the Yandex interface into the matching env vars

The app tracks native `home_feed` banner impressions and `app_open` impressions / clicks into the common monetization endpoint, so Yandex surfaces appear in the same Redis counters as sponsor placements.

## Which block you created

If your block looks like `R-M-19225441-1` and is named something like `Home-лента-баннер`, this is a banner ad unit for the feed.

Use it here:

```env
VITE_YANDEX_HOME_FEED_BANNER_AD_UNIT_ID=R-M-19225441-1
```

Do not place that ID into `VITE_YANDEX_APP_OPEN_AD_UNIT_ID`. App Open requires a separate ad unit created with the `App Open Ads` format.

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
pod 'YandexMobileAds', '7.18.1'
```

If the pod is not installed yet, the plugin stays in no-op mode due to `#if canImport(YandexMobileAds)`.

If Xcode reports a Swift compiler mismatch for `YandexMobileAds 8.0.0`, use `7.18.1` with Xcode 16.4 / Swift 6.1.x. The current Yandex iOS quick start shows `pod 'YandexMobileAds', '7.18.1'` and requires `Xcode 16.1+`.

## Recommended first ad unit

You can now use two separate Yandex formats in the app:

- `home_feed`: adaptive inline banner inside the dish feed
- `app_open`: ad on splash / foreground return

Why:

- the inline banner matches feed-based placement in the home list
- App Open stays outside recipe reading and does not pollute the content feed
- both formats are officially supported by Yandex on iOS

## Suggested rollout

1. Put your existing banner block ID into `VITE_YANDEX_HOME_FEED_BANNER_AD_UNIT_ID`
2. Test feed rendering with `demo-banner-yandex` or your real `R-M-...` ID
3. Create a separate App Open unit if you want monetization on splash / resume
4. Put the App Open ID into `VITE_YANDEX_APP_OPEN_AD_UNIT_ID`
5. Keep the resume cooldown at `600` seconds or higher for a soft UX
6. Add Yandex native ads later only after CTR data from sponsor slots and inline banner is stable

## Format notes

Based on the current Yandex docs on May 6, 2026:

- adaptive inline banners are recommended for feed-based iOS placements
- `Feed` ad units in the Yandex monetization interface are currently marked as Android-only
- App Open uses a dedicated unit format and separate ID
