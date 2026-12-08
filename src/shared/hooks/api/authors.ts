import { buildAuthHeaders, getStoredAccessToken } from './auth-token';
import { isApiError, requestApi } from './api-client';

export type RecipeDraftStatus =
  | 'draft'
  | 'pending_review'
  | 'needs_changes'
  | 'approved'
  | 'rejected';

export type RecipeModerationAction = Extract<
  RecipeDraftStatus,
  'approved' | 'needs_changes' | 'rejected'
>;

export type DraftTranslationContent = {
  name?: string;
  info?: string;
  steps?: string[];
  ingredients?: string[];
};

export type DraftTranslations = Partial<
  Record<'en' | 'fr', DraftTranslationContent>
>;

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

export type AuthorProfileResponse = AuthorProfileSummary & {
  drafts: AuthorDraftSummary[];
};

export type RecipeModerationEvent = {
  id: string;
  draftId: string;
  moderatorId?: string | null;
  action: 'submitted' | RecipeModerationAction;
  comment?: string | null;
  createdAt: string;
};

export type ModerationQueueItem = AuthorDraft & {
  author: AuthorProfileSummary;
  user?: { name: string | null };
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
  status: Extract<
    RecipeDraftStatus,
    'pending_review' | 'needs_changes' | 'approved' | 'rejected'
  >;
};

export type UpsertAuthorProfilePayload = {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  links?: string[];
};

export type RegisterAuthorPayload = {
  displayName: string;
  bio?: string;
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
  status?: Extract<
    RecipeDraftStatus,
    'pending_review' | 'needs_changes' | 'approved' | 'rejected'
  >;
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
    throw new Error('Missing access token');
  }

  return token;
};

export async function fetchAuthorProfile() {
  const token = getRequiredToken();

  try {
    return normalizeAuthorProfile(
      await requestApi<AuthorProfileResponse>('/api/authors/me', {
        headers: buildAuthHeaders(token),
      }),
    );
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function upsertAuthorProfile(payload: UpsertAuthorProfilePayload) {
  const token = getRequiredToken();
  return normalizeAuthorProfile(
    await requestApi<AuthorProfileResponse>('/api/authors/profile', {
      method: 'POST',
      headers: buildAuthHeaders(token, {
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify(payload),
    }),
  )!;
}

export async function checkAuthorDisplayName(displayName: string) {
  const token = getRequiredToken();
  const query = new URLSearchParams({ displayName });
  return requestApi<{ available: boolean }>(
    `/api/authors/display-name-availability?${query}`,
    {
      headers: buildAuthHeaders(token),
    },
  );
}

export async function registerAuthor(payload: RegisterAuthorPayload) {
  const token = getRequiredToken();
  return normalizeAuthorProfile(
    await requestApi<AuthorProfileResponse>('/api/authors/register', {
      method: 'POST',
      headers: buildAuthHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  )!;
}

export async function fetchAuthorDrafts() {
  const token = getRequiredToken();
  return requestApi<AuthorDraftSummary[]>('/api/authors/drafts', {
    headers: buildAuthHeaders(token),
  });
}

export async function createAuthorDraft(payload: CreateAuthorDraftPayload) {
  const token = getRequiredToken();
  return requestApi<AuthorDraftSummary>('/api/authors/drafts', {
    method: 'POST',
    headers: buildAuthHeaders(token, {
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify(payload),
  });
}

export async function fetchAuthorDraft(draftId: string) {
  const token = getRequiredToken();
  return requestApi<AuthorDraft>(`/api/authors/drafts/${draftId}`, {
    headers: buildAuthHeaders(token),
  });
}

export async function updateAuthorDraft(
  draftId: string,
  payload: UpdateAuthorDraftPayload,
) {
  const token = getRequiredToken();
  return requestApi<AuthorDraft>(`/api/authors/drafts/${draftId}`, {
    method: 'PATCH',
    headers: buildAuthHeaders(token, {
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify(payload),
  });
}

export async function submitAuthorDraft(draftId: string) {
  const token = getRequiredToken();
  return requestApi<AuthorDraft>(`/api/authors/drafts/${draftId}/submit`, {
    method: 'POST',
    headers: buildAuthHeaders(token),
  });
}

export async function uploadAuthorRecipeImage(file: File) {
  const token = getRequiredToken();
  const formData = new FormData();
  formData.append('image', file);

  return requestApi<UploadAuthorImageResponse>('/api/authors/uploads/image', {
    method: 'POST',
    headers: buildAuthHeaders(token),
    body: formData,
  });
}

export async function fetchModerationQueue({
  status = 'pending_review',
  page = 1,
  pageSize = 20,
  query = '',
}: FetchModerationQueueParams = {}) {
  const token = getRequiredToken();
  const searchParams = new URLSearchParams({
    status,
    page: String(page),
    pageSize: String(pageSize),
  });

  if (query.trim()) {
    searchParams.set('query', query.trim());
  }

  return requestApi<ModerationQueueResponse>(
    `/api/authors/moderation/queue?${searchParams.toString()}`,
    {
      headers: buildAuthHeaders(token),
    },
  );
}

export async function reviewModerationDraft(
  draftId: string,
  payload: ReviewModerationDraftPayload,
) {
  const token = getRequiredToken();
  return requestApi<AuthorDraft>(`/api/authors/moderation/${draftId}/review`, {
    method: 'POST',
    headers: buildAuthHeaders(token, {
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify(payload),
  });
}

export async function fetchModerationDraft(draftId: string) {
  const token = getRequiredToken();
  return requestApi<ModerationQueueItem>(
    `/api/authors/moderation/${encodeURIComponent(draftId)}`,
    { headers: buildAuthHeaders(token) },
  );
}
