import { buildAuthHeaders, getStoredAccessToken } from "./auth-token";
import { buildApiUrl } from "./api-url";

export type AuthorDraftSummary = {
	id: string;
	status: string;
	name: string;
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

	return (await response.json()) as AuthorProfileResponse | null;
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

	return (await response.json()) as AuthorProfileResponse;
}
