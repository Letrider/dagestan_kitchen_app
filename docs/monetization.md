# Monetization Plan

## What is implemented in the app

The frontend now has reusable native ad / sponsor slots that can later be filled from:

- direct partner campaigns
- Yandex Adfox direct sales
- a future Yandex native ads adapter

Implemented placements:

- Home feed: inline slot after the second card in the main dish list
- Home feed Yandex banner: adaptive inline banner can replace the native sponsor card on iOS
- Tourist block: inline slot after the second `must try` card
- Category list: full-width sponsor card inside the category feed
- Filtered dishes: full-width sponsor card inside filtered results
- Dish `near` tab: sponsor card between the map and nearby places
- App open: native Yandex App Open Ads after splash / on resume with cooldown

Implemented infrastructure:

- frontend feature flags for placements, remote fill, and tracking
- CTA support for sponsor cards
- impression tracking on view via `IntersectionObserver`
- click tracking before CTA navigation
- backend `GET /api/monetization/placements/:placementId`
- backend `POST /api/monetization/events`
- backend admin campaign endpoints
- Redis-backed counters for placement performance
- iOS-first Yandex App Open Ads scaffold for Capacitor
- iOS-first Yandex adaptive inline banner scaffold for the home feed
- persistent Prisma-backed monetization campaigns with priority and schedule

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

- native / feed placements: Yandex adaptive inline banner, Yandex native ads, or Adfox direct placements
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

## Operational next steps

### Campaign operations

Admin API is now ready for persistent campaigns:

- `GET /api/monetization/admin/campaigns`
- `POST /api/monetization/admin/campaigns`
- `PATCH /api/monetization/admin/campaigns/:campaignId`

Campaigns are stored in PostgreSQL through Prisma and already support:

- `id`
- `placementId`
- `campaignType`
- `sponsorName`
- `title`
- `description`
- `meta`
- `imageUrl`
- `ctaLabel`
- `ctaUrl`
- `categories`
- `cities`
- `priority`
- `startsAt`
- `endsAt`
- `isActive`

Recommended first real records:

- `nearby_places` for restaurants and table booking
- `home_tourist` for gastro tours and guides
- `category_feed` for category-specific partner offers

### Example admin payload

```json
{
  "placementId": "nearby_places",
  "campaignType": "direct",
  "sponsorName": "Ресторан Горянка",
  "title": "Попробуйте чуду рядом",
  "description": "Партнерский слот для ресторана в пяти минутах от пользователя.",
  "meta": "Лучше всего работает в карточках с офлайн-намерением.",
  "ctaLabel": "Открыть маршрут",
  "ctaUrl": "https://yandex.ru/maps",
  "imageUrl": "/images/food/chudu-full.png",
  "tone": "sunset",
  "variant": "near",
  "priority": 100,
  "isActive": true,
  "startsAt": "2026-05-10T09:00:00.000Z",
  "endsAt": "2026-06-10T21:00:00.000Z",
  "categories": ["Чуду"],
  "cities": ["Махачкала"]
}
```

### Metrics

Track:

- impressions
- clicks
- App Open impressions / clicks in the same dataset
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
- Frontend Yandex home banner: `VITE_YANDEX_HOME_FEED_BANNER_ENABLED`, `VITE_YANDEX_HOME_FEED_BANNER_AD_UNIT_ID`, `VITE_YANDEX_HOME_FEED_BANNER_TEST_MODE`, `VITE_YANDEX_HOME_FEED_BANNER_MAX_HEIGHT`
- Frontend Yandex App Open: `VITE_YANDEX_APP_OPEN_ENABLED`, `VITE_YANDEX_APP_OPEN_AD_UNIT_ID`, `VITE_YANDEX_APP_OPEN_TEST_MODE`, `VITE_YANDEX_APP_OPEN_DEBUG`, `VITE_YANDEX_APP_OPEN_MIN_INTERVAL_SECONDS`
- Backend: `MONETIZATION_ENABLED`
- Backend admin access: `ADMIN_EMAILS`

## Suggested launch order

1. Launch direct sponsor sales on `nearby_places` and `home_tourist`
2. Add simple impression/click tracking
3. Connect Adfox or backend-managed campaigns
4. Add Yandex App Open Ads carefully after onboarding/splash with a cooldown
5. Add payments for offline experiences and physical products
