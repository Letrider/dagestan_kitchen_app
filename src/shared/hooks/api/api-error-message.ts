import { i18n } from '../../i18n/i18n';
import { getApiErrorServerMessage, isApiError } from './api-client';

const includesOneOf = (value: string, patterns: string[]) =>
  patterns.some((pattern) => value.includes(pattern));

const normalize = (value: string) => value.trim().toLowerCase();

const getNormalizedServerMessage = (error: unknown) =>
  normalize(getApiErrorServerMessage(error));

export const getGenericApiErrorMessage = (
  error: unknown,
  fallback: string = i18n.commonErrorUnknown,
) => {
  if (isApiError(error)) {
    if (error.isNetworkError) {
      return i18n.commonErrorNetwork;
    }

    switch (error.status) {
      case 401:
        return i18n.commonErrorUnauthorized;
      case 403:
        return i18n.commonErrorForbidden;
      case 404:
        return i18n.commonErrorNotFound;
      case 400:
      case 409:
      case 422:
        return i18n.commonErrorValidation;
      default:
        break;
    }
  }

  return fallback;
};

export const getAuthErrorMessage = (error: unknown) => {
  const serverMessage = getNormalizedServerMessage(error);

  if (includesOneOf(serverMessage, ['invalid credentials'])) {
    return i18n.authErrorInvalidCredentials;
  }

  if (includesOneOf(serverMessage, ['email is already registered'])) {
    return i18n.authErrorEmailTaken;
  }

  if (
    includesOneOf(serverMessage, ['email must be an email', 'must be an email'])
  ) {
    return i18n.authErrorInvalidEmail;
  }

  if (
    includesOneOf(serverMessage, [
      'must be longer than or equal to 8 characters',
      'password must be longer than or equal to 8 characters',
    ])
  ) {
    return i18n.authErrorWeakPassword;
  }

  return getGenericApiErrorMessage(error, i18n.authErrorCommon);
};

export const getAuthoringErrorMessage = (error: unknown, fallback: string) => {
  const serverMessage = getNormalizedServerMessage(error);

  if (includesOneOf(serverMessage, ['displayname is required'])) {
    return i18n.profileAuthorNameRequired;
  }

  if (
    includesOneOf(serverMessage, [
      'create author profile before working with recipes',
    ])
  ) {
    return i18n.authorProfileCreateFirst;
  }

  if (includesOneOf(serverMessage, ['recipe draft not found'])) {
    return i18n.authorDraftNotFound;
  }

  if (
    includesOneOf(serverMessage, [
      'image file is required',
      'only image uploads are allowed',
      'only jpeg, png and webp images are allowed',
      'invalid or unsupported image',
      'file too large',
    ])
  ) {
    return i18n.authorDraftInvalidImage;
  }

  if (
    includesOneOf(serverMessage, [
      'only draft or needs_changes recipes can be edited',
      'only draft or needs_changes recipes can be submitted',
    ])
  ) {
    return i18n.authorDraftLocked;
  }

  if (includesOneOf(serverMessage, ['recipe name is required'])) {
    return i18n.authorDraftNameRequired;
  }

  if (includesOneOf(serverMessage, ['at least one step is required'])) {
    return i18n.authorDraftStepsRequired;
  }

  if (includesOneOf(serverMessage, ['at least one ingredient is required'])) {
    return i18n.authorDraftIngredientsRequired;
  }

  if (includesOneOf(serverMessage, ['unsupported recipe categories'])) {
    return i18n.authorDraftCategoriesInvalid;
  }

  if (includesOneOf(serverMessage, ['unsupported recipe size'])) {
    return i18n.authorDraftSizeInvalid;
  }

  return getGenericApiErrorMessage(error, fallback);
};

export const getModerationErrorMessage = (error: unknown, fallback: string) => {
  const serverMessage = getNormalizedServerMessage(error);

  if (includesOneOf(serverMessage, ['moderator access required'])) {
    return i18n.moderationAccessDenied;
  }

  if (
    includesOneOf(serverMessage, [
      'only pending_review recipes can be reviewed',
    ])
  ) {
    return i18n.moderationAlreadyProcessed;
  }

  return getAuthoringErrorMessage(error, fallback);
};
