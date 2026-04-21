import { buildAuthHeaders, getStoredAccessToken } from "./auth-token";
import { buildApiUrl } from "./api-url";

export type AuthorDraftSummary = {
	id: string;
	status: string;
	name: string;
	info?: string | null;
	updatedAt: string;
};

export type AuthorProfileResponse = {
	id: string;
	userId: string;
	displayName: string;
	bio?: string | null;
	avatarUrl?: string | null;
	links: string[];
	drafts: AuthorDraftSummary[];
};

export type UpsertAuthorProfilePayload = {
	displayName?: string;
	bio?: string;
	avatarUrl?: string;
	links?: string[];
};

export type CreateAuthorDraftPayload = {
	name: string;
	info?: string;
	categories?: string[];
	steps?: string[];
	ingredients?: string[];
};

const normalizeAuthorProfile = (profile: AuthorProfileResponse | null) => {
	if (!profile) {
		return null;
	}

	return {
		...profile,
		drafts: profile.drafts ?? [],
	};
};

const getRequiredToken = () => {
	const token = getStoredAccessToken();

	if (!token) {
		throw new Error("Missing access token");
	}

	return token;
};

export async function fetchAuthorProfile() {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl("/api/authors/me"), {
		headers: buildAuthHeaders(token),
	});

	if (response.status === 404) {
		return null;
	}

	if (!response.ok) {
		throw new Error("Failed to fetch author profile");
	}

	return normalizeAuthorProfile((await response.json()) as AuthorProfileResponse | null);
}

export async function upsertAuthorProfile(payload: UpsertAuthorProfilePayload) {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl("/api/authors/profile"), {
		method: "POST",
		headers: buildAuthHeaders(token, {
			"Content-Type": "application/json",
		}),
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error("Failed to save author profile");
	}

	return normalizeAuthorProfile((await response.json()) as AuthorProfileResponse)!;
}

export async function fetchAuthorDrafts() {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl("/api/authors/drafts"), {
		headers: buildAuthHeaders(token),
	});

	if (!response.ok) {
		throw new Error("Failed to fetch author drafts");
	}

	return (await response.json()) as AuthorDraftSummary[];
}

export async function createAuthorDraft(payload: CreateAuthorDraftPayload) {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl("/api/authors/drafts"), {
		method: "POST",
		headers: buildAuthHeaders(token, {
			"Content-Type": "application/json",
		}),
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error("Failed to create author draft");
	}

	return (await response.json()) as AuthorDraftSummary;
}
