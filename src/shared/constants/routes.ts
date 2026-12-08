export const APP_ROUTES = {
  home: '/home',
  profile: '/profile',
  personalDetails: '/profile/personal',
  authorStudio: '/author',
  authorRegistration: '/author/register',
  moderation: '/moderation',
  login: '/login',
  register: '/register',
  favorites: '/favorites',
  shoppingList: '/shopping-list',
  filters: '/filters',
  filteredDishes: '/dish-list/filtered',
} as const;

export const buildAuthorDraftRoute = (draftId: string) =>
  `/author/drafts/${draftId}`;

export const buildModerationDraftRoute = (draftId: string) =>
  `/moderation/${encodeURIComponent(draftId)}`;
