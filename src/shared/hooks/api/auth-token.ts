import { buildApiUrl } from './api-url';

const ACCESS_TOKEN_STORAGE_KEY = 'dagestan_access_token';

type AuthTokenResponse = {
	access_token?: string;
};

export type AuthSessionUser = {
	readonly id: string;
	readonly email: string | null;
	readonly isGuest: boolean;
	readonly role?: string | null;
	readonly canModerate?: boolean;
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
	const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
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

	const response = await fetch(buildApiUrl('/api/auth/guest'), {
		method: 'POST',
	});

	if (!response.ok) {
		throw new Error('Failed to get access token');
	}

	const data = (await response.json()) as AuthTokenResponse;
	return saveAccessTokenFromResponse(data);
}

export async function loginWithEmail(email: string, password: string) {
	const response = await fetch(buildApiUrl('/api/auth/login'), {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ email, password }),
	});

	if (!response.ok) {
		throw new Error('Failed to login');
	}

	const data = (await response.json()) as AuthTokenResponse;
	const token = saveAccessTokenFromResponse(data);
	return token;
}

export async function registerWithEmail(email: string, password: string) {
	const response = await fetch(buildApiUrl('/api/auth/register'), {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ email, password }),
	});

	if (!response.ok) {
		throw new Error('Failed to register');
	}

	const data = (await response.json()) as AuthTokenResponse;
	const token = saveAccessTokenFromResponse(data);
	return token;
}

export async function fetchCurrentUser(accessToken: string) {
	const response = await fetch(buildApiUrl('/api/auth/me'), {
		headers: buildAuthHeaders(accessToken),
	});

	if (!response.ok) {
		throw new Error('Failed to fetch current user');
	}

	const data = (await response.json()) as AuthSessionUser;
	return data;
}

export function buildAuthHeaders(accessToken: string, extraHeaders?: HeadersInit) {
	return {
		...(extraHeaders ?? {}),
		Authorization: `Bearer ${accessToken}`,
	};
}
