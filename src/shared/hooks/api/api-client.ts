import { buildApiUrl } from './api-url';

type ApiErrorPayload = {
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

type ApiErrorOptions = {
  status?: number;
  code?: string;
  payload?: ApiErrorPayload | null;
  responseText?: string;
  isNetworkError?: boolean;
  isAbortError?: boolean;
  cause?: unknown;
};

const DEFAULT_NETWORK_ERROR_MESSAGE = 'Network request failed';
const DEFAULT_ABORT_ERROR_MESSAGE = 'Request timed out';

const extractMessageFromPayload = (payload?: ApiErrorPayload | null) => {
  if (!payload?.message) {
    return '';
  }

  if (Array.isArray(payload.message)) {
    return payload.message.filter(Boolean).join('. ');
  }

  return payload.message;
};

const extractCodeFromPayload = (payload?: ApiErrorPayload | null) => {
  if (!payload?.error) {
    return undefined;
  }

  return payload.error;
};

const parseErrorResponse = async (response: Response) => {
  const contentType = response.headers.get('content-type') ?? '';
  let payload: ApiErrorPayload | null = null;
  let responseText = '';

  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as ApiErrorPayload;
    } catch {
      payload = null;
    }
  } else {
    try {
      responseText = await response.text();
    } catch {
      responseText = '';
    }
  }

  const payloadMessage = extractMessageFromPayload(payload);
  const baseMessage = payloadMessage || responseText.trim();
  const message =
    baseMessage || `Request failed with status ${response.status}`;

  return new ApiError(message, {
    status: response.status,
    code: extractCodeFromPayload(payload),
    payload,
    responseText,
  });
};

export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly payload?: ApiErrorPayload | null;
  readonly responseText?: string;
  readonly isNetworkError: boolean;
  readonly isAbortError: boolean;

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.payload = options.payload;
    this.responseText = options.responseText;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isAbortError = Boolean(options.isAbortError);

    if (options.cause !== undefined) {
      Object.defineProperty(this, 'cause', {
        value: options.cause,
        enumerable: false,
        configurable: true,
      });
    }
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError;

export const getApiErrorServerMessage = (error: unknown) => {
  if (!isApiError(error)) {
    return error instanceof Error ? error.message : '';
  }

  return (
    extractMessageFromPayload(error.payload) ||
    error.responseText ||
    error.message
  );
};

export async function requestApi<T>(
  path: string,
  init?: RequestInit,
  options?: { parseJson?: boolean },
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(buildApiUrl(path), init);
  } catch (error) {
    const isAbortError =
      error instanceof DOMException && error.name === 'AbortError';

    throw new ApiError(
      isAbortError
        ? DEFAULT_ABORT_ERROR_MESSAGE
        : DEFAULT_NETWORK_ERROR_MESSAGE,
      {
        isNetworkError: true,
        isAbortError,
        cause: error,
      },
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (
    options?.parseJson === false ||
    response.status === 204 ||
    response.status === 205
  ) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';

  if (!contentType.includes('application/json')) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
