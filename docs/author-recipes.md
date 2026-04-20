# Author Recipes

Авторские блюда проходят через черновик и модерацию, чтобы основной каталог не превращался в неподтвержденный поток рецептов.

## Roles

- User: обычный зарегистрированный пользователь.
- Author: пользователь с `AuthorProfile`.
- Moderator: пользователь с `role = admin` в базе или email из `ADMIN_EMAILS`.

Гости не могут создавать авторские рецепты.

## Backend Flow

1. Пользователь создает профиль автора:

```http
POST /api/authors/profile
Authorization: Bearer <token>
```

Минимум нужен `displayName`.

2. Автор создает черновик:

```http
POST /api/authors/drafts
Authorization: Bearer <token>
```

Черновик получает статус `draft`.

3. Автор редактирует черновик:

```http
PATCH /api/authors/drafts/:draftId
```

Редактировать можно только статусы `draft` и `needs_changes`.

4. Автор отправляет рецепт на модерацию:

```http
POST /api/authors/drafts/:draftId/submit
```

Перед отправкой обязательны:

- `name`
- минимум один `step`
- минимум один `ingredient`

Статус становится `pending_review`.

5. Модератор смотрит очередь:

```http
GET /api/authors/moderation/queue
GET /api/authors/moderation/queue?status=pending_review
```

6. Модератор принимает решение:

```http
POST /api/authors/moderation/:draftId/review
```

Доступные действия:

- `approved`
- `needs_changes`
- `rejected`

При `approved` рецепт публикуется в `Dish` с `sourceType = author`.

## Environment

Для модераторов без ручного изменения `User.role` можно указать emails:

```env
ADMIN_EMAILS=you@example.com,moderator@example.com
```

## Next Frontend Steps

- Добавить в профиль кнопку `Стать автором`.
- Добавить экран `Авторский кабинет`.
- Добавить форму черновика блюда.
- Добавить preview блюда перед отправкой.
- Добавить экран модерации для админа.
