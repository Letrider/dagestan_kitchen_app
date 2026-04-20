# Recipe Authors And Moderation

## Goal

Let cooks, guides, cafes, and food bloggers publish Dagestan recipes under their own author profile, while keeping the public catalog curated and safe.

## User Roles

- `user`: can save favorites, rate dishes, and submit recipe drafts.
- `author`: has a public profile and can manage their own recipe drafts.
- `moderator`: can approve, reject, or request edits.
- `admin`: can manage users, authors, and moderation rules.

## Data Model Draft

### Author

- `id`
- `userId`
- `displayName`
- `avatarUrl`
- `bio`
- `city`
- `links`
- `isVerified`
- `createdAt`
- `updatedAt`

### RecipeSubmission

- `id`
- `authorId`
- `status`: `draft | pending | approved | rejected | changes_requested`
- `dishId`: optional when editing an existing dish
- `title`
- `categories`
- `region`
- `description`
- `ingredients`
- `steps`
- `stepSeconds`
- `images`
- `sourceNote`
- `moderationComment`
- `createdAt`
- `updatedAt`

### Dish

Future dish records can keep:

- `authorId`
- `approvedSubmissionId`
- `sourceType`: `curated | user_submission | partner_cafe`

## Moderation Flow

1. Author creates a recipe draft.
2. Author submits it for moderation.
3. Moderator reviews ingredients, steps, image quality, and cultural accuracy.
4. Moderator approves, rejects, or requests edits.
5. Approved submission becomes a public dish or updates an existing dish.
6. Public dish displays author attribution.

## Product Ideas

- Author card on dish details.
- “Recipes by local cooks” section on home.
- Verified local badge.
- Recipe collections by author.
- Moderation queue in admin panel.
- Report button for inaccurate recipes.
- Seasonal editorial picks.

## API Draft

- `GET /api/authors/:id`
- `GET /api/authors/:id/dishes`
- `POST /api/recipe-submissions`
- `GET /api/recipe-submissions/mine`
- `PATCH /api/recipe-submissions/:id`
- `POST /api/recipe-submissions/:id/submit`
- `GET /api/moderation/recipe-submissions`
- `POST /api/moderation/recipe-submissions/:id/approve`
- `POST /api/moderation/recipe-submissions/:id/reject`
- `POST /api/moderation/recipe-submissions/:id/request-changes`

## Implementation Order

1. Add database models and migrations.
2. Add backend CRUD for author profile and recipe submissions.
3. Add moderation statuses and moderator-only endpoints.
4. Add author attribution to dish details.
5. Add author profile page.
6. Add submission form with image upload.
7. Add moderation dashboard.
