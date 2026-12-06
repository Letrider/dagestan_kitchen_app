export type AuthUser = {
  sub: string;
  email?: string;
  isGuest?: boolean;
  role?: string;
};
