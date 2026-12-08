import { useIonViewWillEnter } from '@ionic/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APP_ROUTES,
  buildModerationDraftRoute,
} from '../../shared/constants/routes';
import {
  fetchModerationQueue,
  type ModerationQueueResponse,
  type RecipeDraftStatus,
  type RecipeModerationAction,
} from '../../shared/hooks/api/authors';
import { getModerationErrorMessage } from '../../shared/hooks/api/api-error-message';
import { useAuth } from '../../shared/hooks/use-auth';
import { useAppNavigation } from '../../shared/hooks/use-app-navigation';
import { i18n } from '../../shared/i18n/i18n';

export type ModerationFilter = Extract<
  RecipeDraftStatus,
  'pending_review' | 'needs_changes' | 'approved' | 'rejected'
>;

export type ReviewActionConfig = {
  action: RecipeModerationAction;
  label: string;
  className?: string;
  defaultComment: string;
};

export const getModerationStatusLabel = (status: RecipeDraftStatus) => {
  switch (status) {
    case 'pending_review':
      return i18n.authorStudioStatusPending;
    case 'needs_changes':
      return i18n.authorStudioStatusNeedsChanges;
    case 'approved':
      return i18n.authorStudioStatusApproved;
    case 'rejected':
      return i18n.authorStudioStatusRejected;
    default:
      return i18n.authorStudioStatusDraft;
  }
};

export const formatModerationDate = (value?: string | null) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const twoDigits = (part: number) => String(part).padStart(2, '0');
  return `${twoDigits(date.getUTCDate())}.${twoDigits(date.getUTCMonth() + 1)}.${date.getUTCFullYear()} ${twoDigits(date.getUTCHours())}:${twoDigits(date.getUTCMinutes())} UTC`;
};

export const useModerationPage = () => {
  const { open, back } = useAppNavigation();
  const { user, isGuest, isLoading: isAuthLoading } = useAuth();
  const [activeFilter, setActiveFilter] =
    useState<ModerationFilter>('pending_review');
  const [response, setResponse] = useState<ModerationQueueResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const requestId = useRef(0);

  useEffect(() => {
    if (!isAuthLoading && (isGuest || !user?.canModerate)) back(APP_ROUTES.profile);
  }, [back, isAuthLoading, isGuest, user?.canModerate]);

  useEffect(() => {
    if (searchInput.trim() === searchQuery) return;
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, searchQuery]);

  const loadQueue = useCallback(async () => {
    if (isAuthLoading || isGuest || !user?.canModerate) return;
    const id = ++requestId.current;
    setIsLoading(true);
    setError('');
    try {
      const result = await fetchModerationQueue({
        status: activeFilter,
        page,
        pageSize: 20,
        query: searchQuery,
      });
      if (id !== requestId.current) return;
      if (page > result.totalPages) {
        setPage(result.totalPages);
        return;
      }
      setResponse(result);
    } catch (cause) {
      if (id === requestId.current) {
        setResponse(null);
        setError(getModerationErrorMessage(cause, i18n.moderationLoadError));
      }
    } finally {
      if (id === requestId.current) setIsLoading(false);
    }
  }, [activeFilter, isAuthLoading, isGuest, page, searchQuery, user?.canModerate]);

  useEffect(() => {
    void loadQueue();
    return () => {
      requestId.current += 1;
    };
  }, [loadQueue]);
  useIonViewWillEnter(() => {
    void loadQueue();
  });

  const filters: Array<{ value: ModerationFilter; label: string }> = [
    { value: 'pending_review', label: i18n.authorStudioStatusPending },
    { value: 'needs_changes', label: i18n.authorStudioStatusNeedsChanges },
    { value: 'approved', label: i18n.authorStudioStatusApproved },
    { value: 'rejected', label: i18n.authorStudioStatusRejected },
  ];

  return {
    activeFilter,
    filters,
    response,
    isLoading,
    error,
    searchInput,
    setSearchInput,
    searchQuery,
    page,
    setPage,
    handleClose: () => back(APP_ROUTES.profile),
    selectFilter: (filter: ModerationFilter) => {
      setActiveFilter(filter);
      setPage(1);
    },
    openDraft: (id: string) => open(buildModerationDraftRoute(id)),
  };
};
