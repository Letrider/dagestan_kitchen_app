# Dish Content Workflow

## Quick Path

New dishes can be added without editing the large seed file directly.

1. Copy `backend/prisma/content/dish.example.json`.
2. Rename it to `backend/prisma/content/dishes/<dish-id>.json`.
3. Fill Russian fields first.
4. Fill `translations` for `en` and `fr`.
5. Add image/media config in `backend/src/dishes/dish-media.ts`.
6. Run seed.

```bash
cd backend
npm run seed:dishes
```

In Docker:

```bash
docker compose --env-file deploy/backend.env -f deploy/backend.compose.yml exec api npm run seed:dishes
```

## Required Dish Fields

- `id`: stable slug, for example `dargin_chudu_meat_potato`
- `name`: Russian name
- `categories`: searchable categories
- `time`: total minutes
- `imgClass`: legacy visual class
- `info`: Russian description
- `ingredients`: Russian ingredient lines
- `steps`: Russian cooking steps
- `stepSeconds`: duration of each step in seconds
- `rate`: initial editorial rating

## Tourist Phrase

Use `orderPhraseRu` for the phrase shown to tourists.

Example:

```json
"orderPhraseRu": "Здравствуйте, можно пожалуйста аварский хинкал?"
```

The app may show the interface in English or French, but this phrase stays Russian so the tourist can use it with a waiter in Dagestan.

## Translations

Each translation supports:

- `language`: `en` or `fr`
- `name`
- `info`
- `ingredients`
- `steps`

If some translated fields are empty, the API falls back to Russian.

## Images And Arrows

After adding a dish JSON, update `backend/src/dishes/dish-media.ts`:

- choose `image`
- add `arrows` if the dish needs visual explanations
- use `createChuduArrows(...)` for chudu-style dishes

## Moderation Future

When author submissions are implemented, approved recipes should be transformed into the same content shape:

- Russian source fields
- `en/fr` translations
- `orderPhraseRu`
- media config
- moderation metadata
