# Frontend Architecture

## Goal

The frontend is being migrated from a page-centric structure to a layered feature-first architecture suitable for an Ionic mobile app.

The target is not abstract purity. The goal is to:

- keep screens thin
- isolate domain logic
- reduce coupling between UI and data fetching
- make incremental refactoring possible without breaking mobile flows

## Layers

### `app`

Application composition root.

Contains:

- bootstrap hooks
- global providers
- routing
- app-wide initialization

Must not contain feature logic.

### `entities`

Core domain concepts and low-level access to them.

Example:

- `entities/dish/model`
- `entities/dish/api`

Contains:

- domain types
- mappers
- repositories
- domain hooks with entity scope

### `features`

User actions and business scenarios.

Examples:

- filters
- favorites
- reactions
- auth actions

Contains:

- feature state
- orchestration hooks
- small UI related only to that scenario

### `widgets`

Composable screen blocks.

Examples:

- home feed
- category dish list
- search panel

Widgets may depend on `entities`, `features`, `shared`, and legacy UI components during migration.

### `pages`

Route-level composition only.

Page responsibilities:

- mount layout
- read route params
- compose widgets
- connect navigation primitives

Pages should not be the main place for fetch logic and data transformation.

### `shared`

Only truly shared technical utilities.

Allowed examples:

- i18n
- low-level API URL helpers
- storage keys
- generic utils
- base types still used by both legacy and migrated code
- UI primitives: `shared/ui/icons` (SVG icons that inherit `currentColor`) and `shared/ui/IconButton` (icon-only button with a required accessible `label`)
- `shared/constants/images.ts` — the single source of food/category image paths (WebP)

Do not add re-export wrappers in `shared/hooks` or `shared/data` for entity/feature code; import from `@/entities/*` and `@/features/*` directly. UI strings live in `shared/i18n/locales/{ru,en,fr}.ts`.

`shared` is not a place for domain-specific business logic.

## Dependency Rules

Allowed direction:

```text
app -> pages -> widgets -> features -> entities -> shared
```

Also allowed:

- `widgets -> entities`
- `pages -> features`
- `features -> shared`
- `entities -> shared`

Avoid:

- `entities -> features`
- `entities -> widgets`
- `shared -> app`
- `shared -> pages`

## Migration Rules

This repository is in mixed mode.

That means:

- legacy files may remain in place temporarily
- re-export files are acceptable during migration
- moving code is less important than separating responsibilities correctly

When migrating a feature:

1. Move domain logic into `entities`
2. Move scenario logic into `features`
3. Build a widget for the screen block
4. Keep the page thin
5. Leave backward-compatible re-exports if the rest of the app still imports old paths

## Current Migrated Modules

- `entities/dish`
- `features/dish-engagement`
- `features/dish-filters`
- `widgets/home`
- `widgets/dish-list`
- `widgets/author-draft-editor`
- `pages/home`
- `pages/dish-list`

## Current Technical Debt

- `components/main` still contains many screen-level concerns
- several pages still access shared hooks directly
- shared types are still broader than the final target shape
- search and auth flows are not yet split into dedicated features

## Definition Of Done For New Frontend Modules

A module is considered aligned with the architecture when:

- the route page is thin
- UI composition lives in `widgets`
- business scenario logic lives in `features`
- domain logic and repositories live in `entities`
- import paths use barrel exports where practical
- the build passes without adding new cross-layer coupling
