import { buildAuthHeaders, getStoredAccessToken } from "./auth-token";
import { buildApiUrl } from "./api-url";

export type RecipeDraftStatus =
	| "draft"
	| "pending_review"
	| "needs_changes"
	| "approved"
	| "rejected";

export type RecipeModerationAction = Extract<
	RecipeDraftStatus,
	"approved" | "needs_changes" | "rejected"
>;

export type DraftTranslationContent = {
	name?: string;
	info?: string;
	steps?: string[];
	ingredients?: string[];
};

export type DraftTranslations = Partial<Record<"en" | "fr", DraftTranslationContent>>;

export type AuthorDraftSummary = {
	id: string;
	status: RecipeDraftStatus;
	name: string;
	categories?: string[];
	time?: number | null;
	imgClass?: string | null;
	imageUrl?: string | null;
	info?: string | null;
	steps?: string[];
	stepSeconds?: number[];
	ingredients?: string[];
	orderPhraseRu?: string | null;
	persons?: number | null;
	size?: string | null;
	moderatorComment?: string | null;
	translations?: DraftTranslations | null;
	updatedAt: string;
};

export type AuthorDraft = AuthorDraftSummary & {
	createdAt: string;
	submittedAt?: string | null;
	reviewedAt?: string | null;
};

export type AuthorProfileSummary = {
	id: string;
	userId: string;
	displayName: string;
	bio?: string | null;
	avatarUrl?: string | null;
	links: string[];
};

export type AuthorProfileResponse = {
} & AuthorProfileSummary & {
	drafts: AuthorDraftSummary[];
};

export type RecipeModerationEvent = {
	id: string;
	draftId: string;
	moderatorId?: string | null;
	action: "submitted" | RecipeModerationAction;
	comment?: string | null;
	createdAt: string;
};

export type ModerationQueueItem = AuthorDraft & {
	author: AuthorProfileSummary;
	moderationEvents: RecipeModerationEvent[];
};

export type ModerationQueueResponse = {
	items: ModerationQueueItem[];
	total: number;
	page: number;
	pageSize: number;
	totalPages: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
	query: string;
	status: Extract<RecipeDraftStatus, "pending_review" | "needs_changes" | "approved" | "rejected">;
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
	stepSeconds?: number[];
	ingredients?: string[];
	time?: number;
	imgClass?: string;
	imageUrl?: string;
	orderPhraseRu?: string;
	persons?: number;
	size?: string;
	translations?: DraftTranslations;
};

export type UpdateAuthorDraftPayload = Partial<CreateAuthorDraftPayload>;

export type UploadAuthorImageResponse = {
	url: string;
	mimeType: string;
	size: number;
};

export type ReviewModerationDraftPayload = {
	action: RecipeModerationAction;
	comment?: string;
};

export type FetchModerationQueueParams = {
	status?: Extract<RecipeDraftStatus, "pending_review" | "needs_changes" | "approved" | "rejected">;
	page?: number;
	pageSize?: number;
	query?: string;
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

export async function fetchAuthorDraft(draftId: string) {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl(`/api/authors/drafts/${draftId}`), {
		headers: buildAuthHeaders(token),
	});

	if (!response.ok) {
		throw new Error("Failed to fetch author draft");
	}

	return (await response.json()) as AuthorDraft;
}

export async function updateAuthorDraft(draftId: string, payload: UpdateAuthorDraftPayload) {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl(`/api/authors/drafts/${draftId}`), {
		method: "PATCH",
		headers: buildAuthHeaders(token, {
			"Content-Type": "application/json",
		}),
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error("Failed to update author draft");
	}

	return (await response.json()) as AuthorDraft;
}

export async function submitAuthorDraft(draftId: string) {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl(`/api/authors/drafts/${draftId}/submit`), {
		method: "POST",
		headers: buildAuthHeaders(token),
	});

	if (!response.ok) {
		throw new Error("Failed to submit author draft");
	}

	return (await response.json()) as AuthorDraft;
}

export async function uploadAuthorRecipeImage(file: File) {
	const token = getRequiredToken();
	const formData = new FormData();
	formData.append("image", file);

	const response = await fetch(buildApiUrl("/api/authors/uploads/image"), {
		method: "POST",
		headers: buildAuthHeaders(token),
		body: formData,
	});

	if (!response.ok) {
		throw new Error("Failed to upload author recipe image");
	}

	return (await response.json()) as UploadAuthorImageResponse;
}

export async function fetchModerationQueue({
	status = "pending_review",
	page = 1,
	pageSize = 20,
	query = "",
}: FetchModerationQueueParams = {}) {
	const token = getRequiredToken();
	const searchParams = new URLSearchParams({
		status,
		page: String(page),
		pageSize: String(pageSize),
	});

	if (query.trim()) {
		searchParams.set("query", query.trim());
	}

	const response = await fetch(
		buildApiUrl(`/api/authors/moderation/queue?${searchParams.toString()}`),
		{
			headers: buildAuthHeaders(token),
		},
	);

	if (!response.ok) {
		throw new Error("Failed to fetch moderation queue");
	}

	return (await response.json()) as ModerationQueueResponse;
}

export async function reviewModerationDraft(
	draftId: string,
	payload: ReviewModerationDraftPayload,
) {
	const token = getRequiredToken();
	const response = await fetch(buildApiUrl(`/api/authors/moderation/${draftId}/review`), {
		method: "POST",
		headers: buildAuthHeaders(token, {
			"Content-Type": "application/json",
		}),
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error("Failed to review moderation draft");
	}

	return (await response.json()) as AuthorDraft;
}
