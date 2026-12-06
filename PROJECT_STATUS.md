# Dagestan Kitchen App - Project Status

**Дата обновления:** 2 июня 2026

## 📋 Обзор проекта

**Dagestan Kitchen App** — это мобильное приложение для iOS на Ionic React, которое показывает рецепты дагестанской кухни, позволяет пользователям сохранять избранное, оценивать блюда, а авторам публиковать свои рецепты с системой модерации.

**Стек технологий:**

- **Frontend:** Ionic React, React 18, Vite, TypeScript, Sass, Capacitor для iOS
- **Backend:** NestJS, Prisma ORM, PostgreSQL, Redis
- **Тестирование:** Vitest (frontend), Jest (backend), Cypress (e2e)

---

## 🏗️ Архитектура

### Frontend Структура

```
src/
├── app/              # Инициализация, провайдеры, роутер
├── entities/         # Доменные модели (например, блюда, пользователи)
├── features/         # Бизнес-логика фич (фильтры, избранное, монетизация)
├── widgets/          # Переиспользуемые UI блоки (ленты, карточки, панели)
├── pages/            # Тонкие компоненты для маршрутов
├── components/       # UI компоненты (переходный период миграции)
└── shared/           # Утилиты, i18n, константы
```

**Философия:** Избежать монолитных страниц, изолировать логику в `entities` и `features`, делать UI переиспользуемым через `widgets`.

### Backend Структура

```
backend/src/
├── app.module.ts           # Корневой модуль
├── auth/                   # Аутентификация и авторизация
├── users/                  # Управление пользователями
├── authors/                # Профили авторов рецептов
├── dishes/                 # Каталог блюд
├── favorites/              # Избранные блюда пользователя
├── monetization/           # Реклама и спонсорские размещения
├── places/                 # Места (рестораны, заведения)
├── common/                 # Prisma, Redis, конфигурация
└── main.ts                 # Entry point
```

---

## ✅ Готовые функции

### 1. Аутентификация и Авторизация

**Реализовано:**

- ✅ JWT-based аутентификация
- ✅ Регистрация пользователя с email и паролем
- ✅ Вход в аккаунт
- ✅ Роли: `user`, `author`, `moderator`, `admin`
- ✅ Защита маршрутов на backend (guards)

**Эндпоинты:**

- `POST /api/auth/register` — регистрация
- `POST /api/auth/login` — вход
- `GET /api/auth/profile` — профиль текущего пользователя

**Frontend:**

- ✅ Страница регистрации (`Register.tsx`)
- ✅ Страница логина (`Login.tsx`)
- ✅ Выбор языка при первом входе (`ChooseLanguage.tsx`)
- ✅ Хранение токена в Capacitor Preferences

---

### 2. Каталог блюд

**Реализовано:**

- ✅ База данных ~50+ рецептов дагестанской кухни
- ✅ Поиск по названию и категориям
- ✅ Фильтрация по времени приготовления, категориям
- ✅ Поддержка многоязычности (русский, английский, французский)
- ✅ Система оценок (rating) и реакций пользователей
- ✅ Детальное описание шагов с временем приготовления

**Модель данных:**

```prisma
model Dish {
  id: string              # Уникальный идентификатор
  name: string            # Название на русском
  categories: string[]    # Категории блюда
  time: int              # Время приготовления в минутах
  imgClass: string       # Класс для выбора изображения
  info: string           # Описание
  steps: string[]        # Шаги приготовления
  stepSeconds: int[]     # Время каждого шага
  ingredients: string[]  # Ингредиенты
  orderPhraseRu: string  # Фраза для туристов на русском
  rate: int              # Редакционная оценка
  authorId: string?      # Автор (если не куратор)
  translations: DishTranslation[] # Переводы
}
```

**Эндпоинты:**

- `GET /api/dishes` — список всех блюд
- `GET /api/dishes/:id` — детали блюда
- `GET /api/dishes/search?q=name` — поиск
- `GET /api/dishes/category/:category` — по категории

**Frontend:**

- ✅ Главная страница с лентой блюд (`Home.tsx`)
- ✅ Детальная страница блюда с пошаговыми инструкциями (`Dish.tsx`)
- ✅ Режим готовки с полноэкранным видом шагов (`CookMode.tsx`)
- ✅ Список блюд по категориям (`DishList.tsx`)
- ✅ Фильтрация блюд (`Filter.tsx`, `FilteredDishes.tsx`)

---

### 3. Избранные блюда

**Реализовано:**

- ✅ Сохранение в избранное с проверкой дубликатов
- ✅ Удаление из избранного
- ✅ Список всех избранных блюд пользователя
- ✅ Синхронизация между устройством и серверком

**Модель:**

```prisma
model Favorite {
  id: string
  userId: string    # Владелец
  dishId: string    # Блюдо
  createdAt: DateTime
  @@unique([userId, dishId])
}
```

**Эндпоинты:**

- `GET /api/favorites` — список избранного пользователя
- `POST /api/favorites/:dishId` — добавить в избранное
- `DELETE /api/favorites/:dishId` — удалить из избранного

**Frontend:**

- ✅ Страница "Избранное" (`Favorites.tsx`)
- ✅ Иконка добавления в избранное на каждой карточке
- ✅ Локальное состояние синхронизируется с сервером

---

### 4. Оценки и Реакции

**Реализовано:**

- ✅ Система рейтингов 1-5 звезд
- ✅ Одна оценка на пользователя за блюдо
- ✅ Эмодзи реакции (like/dislike)
- ✅ Агрегация оценок для рекомендаций

**Модели:**

```prisma
model Reaction {
  id: string
  userId: string
  dishId: string
  rating: int          # 1-5
  createdAt, updatedAt
  @@unique([userId, dishId])
}

model DishRating {
  id: string
  userId: string
  dishId: string
  rating: int          # 1-5
  createdAt, updatedAt
  @@unique([userId, dishId])
}
```

**Эндпоинты:**

- `POST /api/favorites/:dishId/rate` — оценить блюдо
- `GET /api/dishes/:id/rating` — средняя оценка

---

### 5. Профиль пользователя

**Реализовано:**

- ✅ Просмотр личного профиля
- ✅ Просмотр авторского профиля
- ✅ Редактирование профиля (имя, аватар, био)
- ✅ Список рецептов автора

**Модель:**

```prisma
model User {
  id: string
  email: string       @unique
  password: string
  role: string        # user, author, moderator, admin
  authorProfile: AuthorProfile?
}

model AuthorProfile {
  id: string
  userId: string      @unique
  displayName: string
  bio: string?
  avatarUrl: string?
  links: string[]
  createdAt, updatedAt
}
```

**Эндпоинты:**

- `GET /api/users/profile` — профиль текущего пользователя
- `GET /api/authors/:authorId` — профиль автора
- `PATCH /api/users/profile` — обновить профиль
- `GET /api/authors/:authorId/recipes` — рецепты автора

**Frontend:**

- ✅ Страница профиля (`Profile.tsx`)
- ✅ Редактирование профиля
- ✅ История рецептов пользователя

---

### 6. Авторство и Публикация Рецептов

**Реализовано:**

- ✅ Создание черновиков рецептов авторами
- ✅ Полная форма с полями: названием, ингредиентами, шагами, временем, категориями
- ✅ Загрузка изображений
- ✅ Сохранение в черновики
- ✅ Отправка на модерацию
- ✅ Переводы на English и Français

**Модель:**

```prisma
model RecipeDraft {
  id: string
  authorId: string
  userId: string
  publishedDishId: string?
  status: string              # draft, submitted, approved, rejected, changes_requested
  name: string
  categories: string[]
  time: int?
  imgClass: string
  imageUrl: string?
  info: string?
  steps: string[]
  stepSeconds: int[]
  ingredients: string[]
  persons: int?
  size: string?
  translations: Json?         # {en: {...}, fr: {...}}
  moderatorComment: string?
  submittedAt, reviewedAt: DateTime?
  createdAt, updatedAt
}
```

**Эндпоинты:**

- `GET /api/authors/my-drafts` — мои черновики
- `POST /api/authors/drafts` — создать черновик
- `PATCH /api/authors/drafts/:draftId` — обновить черновик
- `POST /api/authors/drafts/:draftId/submit` — отправить на модерацию
- `DELETE /api/authors/drafts/:draftId` — удалить черновик

**Frontend:**

- ✅ Редактор черновиков рецептов (`AuthorDraftEditor.tsx`)
- ✅ Студия автора с управлением рецептами (`AuthorStudio.tsx`)
- ✅ Форма с полным редактированием всех полей
- ✅ Шаг-за-шагом интерфейс создания рецепта

---

### 7. Система Модерации

**Реализовано:**

- ✅ Одобрение / отклонение рецептов модератором
- ✅ Запросы на изменения с комментариями
- ✅ История всех действий модерации
- ✅ Уведомления автору о результатах

**Модель:**

```prisma
model RecipeModerationEvent {
  id: string
  draftId: string
  moderatorId: string?        # Кто модерировал
  action: string              # approved, rejected, changes_requested
  comment: string?            # Комментарий модератора
  createdAt: DateTime
}
```

**Эндпоинты:**

- `GET /api/moderation/pending` — рецепты в очереди (moderator only)
- `POST /api/moderation/drafts/:draftId/approve` — одобрить
- `POST /api/moderation/drafts/:draftId/reject` — отклонить
- `POST /api/moderation/drafts/:draftId/request-changes` — запросить изменения

**Frontend:**

- ✅ Страница модерации (`Moderation.tsx`)
- ✅ Очередь на одобрение/отклонение рецептов
- ✅ История действий модератора

---

### 8. Монетизация и Спонсорские Размещения

**Реализовано:**

- ✅ Система рекламных размещений (native ads)
- ✅ Поддержка спонсорских карточек в разных местах приложения
- ✅ Отслеживание впечатлений (impressions) через IntersectionObserver
- ✅ Отслеживание кликов перед переходом на сайт спонсора
- ✅ Приоритизация и расписание кампаний
- ✅ Redis-backed счетчики для аналитики

**Размещения:**

- **home_feed** — встроенный слот после 2-й карточки на главной
- **home_yandex_banner** — адаптивный баннер Яндекса на главной (iOS)
- **tourist_block** — размещение в блоке "must try"
- **category_feed** — полноширокая карточка в списке категорий
- **filtered_dishes** — размещение в отфильтрованных результатах
- **nearby_places** — карточка между картой и местами рядом
- **app_open** — Яндекс App Open Ads при открытии приложения (iOS)

**Модель:**

```prisma
model MonetizationCampaign {
  id: string
  placementId: string         # Куда показывать
  campaignType: string        # house, partner, yandex
  sponsorName: string
  title: string
  description: string
  imageUrl: string
  ctaUrl: string?             # Ссылка для CTA
  ctaLabel: string?
  tone: string                # Стиль (sky, warm и т.д.)
  variant: string             # feed, banner, card и т.д.
  fullSpan: boolean
  categories: string[]        # Для каких категорий
  cities: string[]            # Для каких городов
  priority: int
  isActive: boolean
  startsAt, endsAt: DateTime?
}
```

**Эндпоинты:**

- `GET /api/monetization/placements/:placementId` — получить кампанию для размещения
- `POST /api/monetization/events` — отправить событие (impression, click)
- `GET /api/monetization/admin/campaigns` — список кампаний (admin)
- `POST /api/monetization/admin/campaigns` — создать кампанию (admin)
- `PATCH /api/monetization/admin/campaigns/:id` — обновить кампанию (admin)

**Frontend:**

- ✅ Компоненты рекламных карточек в разных местах
- ✅ Отслеживание видимости через IntersectionObserver
- ✅ CTA с отслеживанием клика

**Без рекламы (intentional no-ad zones):**

- режим готовки
- пошаговые инструкции
- избранное
- аутентификация
- редактирование профиля
- модерация и авторские функции

---

### 9. Места (рестораны, заведения)

**Реализовано:**

- ✅ Список мест (заведений) рядом с пользователем
- ✅ Интеграция с 2GIS Map GL для отображения на карте
- ✅ Фильтрация мест по типам (ресторан, кафе, палатка и т.д.)
- ✅ Сортировка по расстоянию

**Модель:**

```prisma
model Place {
  id: string
  name: string
  type: string                # restaurant, cafe, market
  latitude: float
  longitude: float
  address: string
  phone: string?
  website: string?
  dishes: string[]            # Какие блюда подают
}
```

**Эндпоинты:**

- `GET /api/places/nearby?lat=X&lng=Y&radius=R` — места рядом
- `GET /api/places/:id` — детали места
- `GET /api/places/search?q=name` — поиск мест

**Frontend:**

- ✅ Вкладка "Near" на странице блюда с картой
- ✅ Список мест рядом на карте
- ✅ Навигация к месту через Apple Maps / Google Maps

---

### 10. Многоязычность (i18n)

**Реализовано:**

- ✅ Поддержка 3 языков: Русский, English, Français
- ✅ Переводы на уровне блюд (recipes, ingredients, steps)
- ✅ UI переводы через react-localization
- ✅ Переключение языка в приложении
- ✅ Выбор языка при первом входе

**Языковые паки:**

- Русский (по умолчанию)
- English
- Français

**Frontend:**

- ✅ Страница выбора языка (`ChooseLanguage.tsx`)
- ✅ Переключатель языка в меню
- ✅ Все UI элементы переведены

---

### 11. Rate Limiting и Throttling

**Реализовано:**

- ✅ Global rate limiting на backend (120 запросов в 60 сек на IP)
- ✅ Throttler Guard в NestJS
- ✅ Защита от DDoS и брутфорса

---

### 12. Health Check

**Реализовано:**

- ✅ Endpoint `/api/health` для проверки статуса сервера
- ✅ Проверка соединения с БД
- ✅ Мониторинг доступности

---

## 🗄️ База данных

**Платформа:** PostgreSQL с ORM Prisma

**Основные таблицы:**

- `User` — пользователи системы
- `AuthorProfile` — профили авторов
- `Dish` — каталог блюд
- `RecipeDraft` — черновики рецептов
- `RecipeModerationEvent` — история модерации
- `Favorite` — избранные блюда
- `Reaction` — реакции/оценки
- `DishRating` — рейтинги блюд
- `DishTranslation` — переводы блюд
- `MonetizationCampaign` — рекламные кампании
- `Place` — места (рестораны, заведения)

**Миграции:** Автоматические через Prisma, хранятся в `backend/prisma/migrations/`

**Seed данные:** ~50+ рецептов дагестанской кухни в `backend/prisma/content/`

---

## 📱 iOS Функции (Capacitor)

**Реализовано:**

- ✅ Статус-бар и управление UI
- ✅ Сплэш-скрин при запуске приложения
- ✅ Локальные уведомления
- ✅ Геолокация для поиска мест рядом
- ✅ Хранилище приложения (Preferences) для токенов и настроек
- ✅ Ориентация экрана (portrait/landscape)
- ✅ Хаптические обратные связи (тактильные ощущения)
- ✅ Скаффолд для Yandex App Open Ads (iOS-first)
- ✅ Скаффолд для Yandex адаптивных баннеров

---

## 🚀 Развертывание

### Docker

**Готово:**

- ✅ `docker-compose.yml` для локальной разработки
- ✅ `Dockerfile` для backend
- ✅ `deploy/backend.compose.yml` для production
- ✅ `deploy/backend.env.example` с переменными окружения

**Команды:**

```bash
# Локальная разработка
npm run docker:up      # Поднять контейнеры
npm run docker:down    # Остановить контейнеры

# Production
docker compose --env-file deploy/backend.env \
  -f deploy/backend.compose.yml up -d
```

### iOS

**Готово:**

- ✅ Xcode проект в `ios/App/App.xcodeproj`
- ✅ Capacitor синхронизация
- ✅ Podfile с зависимостями
- ✅ Локальная регистрация плагинов
- ✅ Поддержка Cloud разработки

**Команды:**

```bash
# Локальная разработка
npm run cap:ios:cloud  # Build, sync, open в Xcode
npm run dev:all        # Frontend + backend одновременно

# Регистрация плагинов
node scripts/register-ios-local-plugins.mjs
```

---

## 🔧 Команды разработки

**Frontend:**

```bash
npm install              # Установить зависимости
npm run dev              # Запустить dev-сервер (с proxy на backend)
npm run build            # Production build
npm run test.unit        # Unit тесты (Vitest)
npm run test.e2e         # E2E тесты (Cypress)
npm run lint             # Проверить код
```

**Backend:**

```bash
cd backend
npm install              # Установить зависимости
npm run start:dev        # Dev mode с hot reload
npm run build            # Production build
npm run test             # Unit + интеграционные тесты
npm run seed:dishes      # Загрузить блюда в БД
npm run migrate          # Запустить миграции Prisma
```

**Одновременно:**

```bash
npm run dev:all          # Frontend + Backend + примерно на одной консоли
```

---

## ⚙️ Переменные окружения

**Frontend (VITE\_\*):**

- `VITE_API_URL` — URL backend API (default: `http://localhost:3000`)

**Backend (.env):**

- `DATABASE_URL` — PostgreSQL подключение (required)
- `JWT_SECRET` — Секрет для подписания JWT (required)
- `REDIS_URL` — Redis для счетчиков (optional)
- `NODE_ENV` — development / production

**Пример:**

```env
DATABASE_URL="postgresql://user:password@localhost:5432/dagestan_kitchen"
JWT_SECRET="your-super-secret-key-change-in-production"
REDIS_URL="redis://localhost:6379"
NODE_ENV="development"
```

---

## 📊 Тестирование

**Unit тесты (Frontend):**

- ✅ Vitest + @testing-library/react
- Команда: `npm run test.unit -- --run`

**E2E тесты:**

- ✅ Cypress для полных сценариев
- Команда: `npm run test.e2e`

**Backend тесты:**

- ✅ Jest + supertest
- Команда: `npm --prefix backend test -- --runInBand`
- Включены e2e spec в `backend/test/`

---

## 🗺️ Интеграции

### 2GIS Map GL

- ✅ Карты для отображения мест
- ✅ Использовано на вкладке "Near" в деталях блюда

### Yandex (подготовлено, не полностью интегрировано)

- ⏳ Yandex App Open Ads (скаффолд готов)
- ⏳ Yandex адаптивные баннеры для iOS (скаффолд готов)
- ⏳ Yandex Advertising Network (планируется для Phase 2)

---

## 📝 Документация

Подробная документация в `/docs/`:

- [`architecture.md`](docs/architecture.md) — Frontend архитектура и слои
- [`dish-content-workflow.md`](docs/dish-content-workflow.md) — Как добавлять блюда
- [`recipe-authors-and-moderation.md`](docs/recipe-authors-and-moderation.md) — Авторство и модерация
- [`monetization.md`](docs/monetization.md) — Система монетизации и рекламы
- [`deploy.md`](docs/deploy.md) — Развертывание в production
- [`yandex-ads.md`](docs/yandex-ads.md) — Интеграция Yandex Ads
- [`author-recipes.md`](docs/author-recipes.md) — Система рецептов авторов

---

## 🚦 На что обратить внимание

### Текущее состояние кода

- Frontend активно мигрирует с page-centric на feature-first архитектуру
- Много "переходных" компонентов в `components/` параллельно с новой структурой в `features/` и `widgets/`
- Это нормально и ожидается — миграция идет постепенно

### Готовые фичи можно развивать:

- Монетизация готова к интеграции с Yandex SDK
- Авторство и модерация готовы к расширению (например, верификация авторов)
- Места (places) можно расширить в хранилище и функциях поиска
- i18n поддерживает добавление новых языков без изменения кода

### Потенциальные улучшения:

- Добавить больше рецептов (сейчас ~50)
- Интегрировать полноценно Yandex Ads SDK через Capacitor plugin
- Добавить push-уведомления (Capacitor готов)
- Добавить оффлайн-режим для сохраненных рецептов
- Analytics интеграция (Firebase, Mixpanel и т.д.)

---

## ✨ Итоговое резюме

**Готово и работает:**

- ✅ Полная система аутентификации и авторизации
- ✅ Каталог 50+ блюд дагестанской кухни
- ✅ Избранные блюда и оценки
- ✅ Профили авторов
- ✅ Публикация рецептов авторами с модерацией
- ✅ Система монетизации с рекламными размещениями
- ✅ Поиск мест рядом с геолокацией
- ✅ Многоязычность (3 языка)
- ✅ iOS интеграция через Capacitor
- ✅ Docker для локальной разработки и production
- ✅ Rate limiting и security basics

**Приложение полностью функционально** и готово к дальнейшему развитию, добавлению новых фич, оптимизации и развертыванию.

---

_Сгенерировано: 2 июня 2026_
