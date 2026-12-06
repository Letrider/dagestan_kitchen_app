import { requestApi } from './api-client';

const ACCESS_TOKEN_STORAGE_KEY = 'dagestan_access_token';

type AuthTokenResponse = {
  access_token?: string;
};

export type AuthSessionUser = {
  readonly id: string;
  readonly email: string | null;
  readonly isGuest: boolean;
  readonly role?: 'user' | 'author' | 'moderator' | 'admin' | null;
  readonly canModerate?: boolean;
  readonly name?: string | null;
  readonly city?: string | null;
};

type JwtPayload = {
  sub: string;
  email?: string;
  isGuest?: boolean;
  exp?: number;
  iat?: number;
};

const decodeBase64Url = (value: string) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    '=',
  );
  return atob(padded);
};

const parseJwtPayload = (token: string): JwtPayload | null => {
  const parts = token.split('.');
  const encodedPayload = parts[1];

  if (parts.length < 2 || !encodedPayload) {
    return null;
  }

  try {
    return JSON.parse(decodeBase64Url(encodedPayload)) as JwtPayload;
  } catch {
    return null;
  }
};

const isExpired = (payload: JwtPayload | null) => {
  if (!payload?.exp) {
    return false;
  }

  return payload.exp * 1000 <= Date.now();
};

const saveAccessTokenFromResponse = (data: AuthTokenResponse) => {
  if (!data.access_token) {
    throw new Error('No access token in response');
  }

  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, data.access_token);
  return data.access_token;
};

export const getStoredAccessToken = () => {
  const token = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);

  if (!token) {
    return null;
  }

  const payload = parseJwtPayload(token);

  if (isExpired(payload)) {
    clearAccessToken();
    return null;
  }

  return token;
};

export const clearAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
};

export const getUserFromToken = (token: string): AuthSessionUser | null => {
  const payload = parseJwtPayload(token);

  if (!payload?.sub || isExpired(payload)) {
    return null;
  }

  return {
    id: payload.sub,
    email: payload.email ?? null,
    isGuest: Boolean(payload.isGuest),
  };
};

export const getStoredAuthUser = () => {
  const token = getStoredAccessToken();

  if (!token) {
    return null;
  }

  return getUserFromToken(token);
};

export async function getOrCreateAccessToken() {
  const existing = getStoredAccessToken();

  if (existing) {
    return existing;
  }

  const data = await requestApi<AuthTokenResponse>('/api/auth/guest', {
    method: 'POST',
  });
  return saveAccessTokenFromResponse(data);
}

export async function loginWithEmail(email: string, password: string) {
  const data = await requestApi<AuthTokenResponse>('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  const token = saveAccessTokenFromResponse(data);
  return token;
}

export async function registerWithEmail(
  email: string,
  password: string,
  name: string,
  city: string,
) {
  const data = await requestApi<AuthTokenResponse>('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, name, city }),
  });
  const token = saveAccessTokenFromResponse(data);
  return token;
}

export async function fetchRegistrationCities(
  query: string,
  language: 'ru' | 'en' | 'fr',
) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=${language}&format=json`,
  );
  if (!response.ok) throw new Error('City search is unavailable');
  const payload = (await response.json()) as {
    results?: Array<{ name?: string }>;
  };
  return Array.from(
    new Set(
      (payload.results ?? [])
        .map((place) => place.name?.trim())
        .filter((name): name is string => Boolean(name)),
    ),
  );
}

export async function fetchCurrentUser(accessToken: string) {
  return requestApi<AuthSessionUser>('/api/auth/me', {
    headers: buildAuthHeaders(accessToken),
  });
}

export function buildAuthHeaders(
  accessToken: string,
  extraHeaders?: HeadersInit,
) {
  return {
    ...(extraHeaders ?? {}),
    Authorization: `Bearer ${accessToken}`,
  };
}
