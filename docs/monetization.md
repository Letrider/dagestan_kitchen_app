# Monetization Plan

## What is implemented in the app

The frontend now has reusable native ad / sponsor slots that can later be filled from:

- direct partner campaigns
- Yandex Adfox direct sales
- a future Yandex native ads adapter

Implemented placements:

- Home feed: inline slot after the second card in the main dish list
- Tourist block: inline slot after the second `must try` card
- Category list: full-width sponsor card inside the category feed
- Filtered dishes: full-width sponsor card inside filtered results
- Dish `near` tab: sponsor card between the map and nearby places

Implemented infrastructure:

- frontend feature flags for placements, remote fill, and tracking
- CTA support for sponsor cards
- impression tracking on view via `IntersectionObserver`
- click tracking before CTA navigation
- backend `GET /api/monetization/placements/:placementId`
- backend `POST /api/monetization/events`
- Redis-backed counters for placement performance

Intentional no-ad zones:

- cook mode
- recipe steps
- favorites
- auth
- profile editing
- moderation and author flows

## Recommended revenue model

### Phase 1. Direct local partnerships

Sell native placements to:

- restaurants
- gastro tours
- food courts and markets
- local food brands
- souvenir / farm product sellers

Best placements for direct sales:

- `nearby_places`
- `home_tourist`
- `category_feed`

### Phase 2. Yandex ad stack

Recommended split:

- native / feed placements: Yandex native ads or Adfox direct placements
- app open: Yandex App Open Ads
- fallback fill: Yandex Advertising Network / Mediation

Important implementation note:

This project is Ionic React + Capacitor. Official Yandex Mobile Ads SDK documentation currently lists Android, iOS, React Native, Flutter, Unity, and Compose Multiplatform, but not Capacitor directly. That means production integration will likely require a custom Capacitor plugin wrapping the native iOS and Android SDKs.

### Phase 3. Commerce

Best paid offers for this product:

- table booking or tasting booking
- gastro tours
- master classes
- food boxes / gift kits
- local products

For physical goods and offline services, Yandex Pay / YooKassa is a strong fit.

For digital premium content inside iOS, account for Apple In-App Purchase rules before choosing an external payment flow.

## What still needs to be built

### Backend campaign layer

The current backend already returns a house campaign per placement and tracks impressions / clicks.

The next step is a persistent campaign entity with:

- `id`
- `placementId`
- `title`
- `description`
- `imageUrl`
- `ctaLabel`
- `ctaUrl`
- `categories`
- `cities`
- `priority`
- `startsAt`
- `endsAt`
- `isActive`
- `campaignType` (`direct`, `adfox`, `yandex-native`, `house`)

### Metrics

Track:

- impressions
- clicks
- CTR by placement
- open dish after impression
- open map after impression
- sponsor -> restaurant conversion

### Business rules

- max 1 inline promo per feed viewport chunk
- no promo inside cook mode
- no promo before first meaningful content
- sponsored cards must always have a visible ad label

## Environment flags

- Frontend: `VITE_MONETIZATION_ENABLED`, `VITE_MONETIZATION_REMOTE_ENABLED`, `VITE_MONETIZATION_TRACKING_ENABLED`
- Backend: `MONETIZATION_ENABLED`

## Suggested launch order

1. Launch direct sponsor sales on `nearby_places` and `home_tourist`
2. Add simple impression/click tracking
3. Connect Adfox or backend-managed campaigns
4. Add Yandex App Open Ads carefully after onboarding/splash
5. Add payments for offline experiences and physical products
