export const USER_ROLES = ['user', 'author', 'moderator', 'admin'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const isUserRole = (value: string): value is UserRole =>
  USER_ROLES.includes(value as UserRole);
