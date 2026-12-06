# Dagestan Kitchen App

Ionic mobile application with a React/Vite frontend and a NestJS/Prisma backend.

## Stack

- Frontend: Ionic React, React 18, Vite, TypeScript, Sass
- Mobile shell: Capacitor iOS
- Backend: NestJS, Prisma, PostgreSQL, Redis
- Tests: Vitest, Cypress, Jest on backend

## Repository Layout

```text
src/
  app/         # app bootstrap, providers, router
  entities/    # domain models and repositories
  features/    # user scenarios and feature state
  widgets/     # reusable screen blocks
  pages/       # thin page-level composition
  components/  # legacy UI/components kept during migration
  shared/      # common utilities, i18n, low-level helpers

backend/
  src/         # NestJS modules
  prisma/      # schema and migrations
```

Detailed frontend architecture rules are documented in [docs/architecture.md](/Users/letrider/Documents/GitHub/dagestan_kitchen_app/docs/architecture.md).

## Frontend Commands

- Install dependencies: `npm install`
- Run frontend: `npm run dev`
- Build frontend: `npm run build`
- Preview build: `npm run preview`
- Run unit tests: `npm run test.unit -- --run`
- Run lint: `npm run lint`

## Backend Commands

- Install backend dependencies: `npm --prefix backend install`
- Run backend in dev mode: `npm --prefix backend run start:dev`
- Build backend: `npm --prefix backend run build`
- Run backend tests: `npm --prefix backend test -- --runInBand`

## Environment

Root frontend uses `VITE_API_URL` to reach the backend.
For local web development, Vite now proxies `/api/*` to `http://localhost:3000`.

Local dev flow:

- Start backend on port `3000`
- Run frontend with `npm run dev`
- Frontend requests to `/api/*` are forwarded to backend automatically

Example:

```bash
VITE_API_URL=http://192.168.1.122:3000 npm run dev
```

Backend requires at least:

- `DATABASE_URL`
- `JWT_SECRET`

Health endpoint:

- `/api/health`

## Current Architecture Status

Migrated to the new structure:

- `app/`
- `entities/dish/`
- `features/dish-engagement/`
- `features/dish-filters/`
- `widgets/home/`
- `widgets/dish-list/`
- `pages/home/`
- `pages/dish-list/`

Still partially legacy:

- `components/main/`
- several `pages/*.tsx`
- part of `shared/`

The migration is incremental. Legacy re-exports are preserved intentionally to avoid breaking the app while features move into the new layers.

## Development Rules

- New business logic goes to `entities/` or `features/`, not `pages/`
- `pages/` should compose screens, not fetch and transform data directly
- `widgets/` may use `entities/` and `features/`
- `shared/` is for truly shared technical code only
- Prefer adding barrel exports for each new module

## Recommended Next Steps

1. Move `Dish` screen into `widgets + pages + entities`
2. Extract `Search` into a dedicated feature and widget split
3. Migrate auth-related UI flows into `features/auth`
4. Gradually reduce direct imports from legacy `components/main`
