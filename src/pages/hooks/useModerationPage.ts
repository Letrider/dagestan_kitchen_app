import { useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { APP_ROUTES } from '../../shared/constants/routes';
import {
  fetchModerationQueue,
  reviewModerationDraft,
  type ModerationQueueResponse,
  type RecipeDraftStatus,
  type RecipeModerationAction,
} from '../../shared/hooks/api/authors';
import { getModerationErrorMessage } from '../../shared/hooks/api/api-error-message';
import { useAuth } from '../../shared/hooks/use-auth';
import { i18n } from '../../shared/i18n/i18n';
import { useNotifications } from '../../shared/ui/notifications';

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
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

export const useModerationPage = (reviewActions: ReviewActionConfig[]) => {
  const router = useIonRouter();
  const { user, isGuest } = useAuth();
  const { success, error: showError } = useNotifications();
  const [activeFilter, setActiveFilter] =
    useState<ModerationFilter>('pending_review');
  const [queueResponse, setQueueResponse] =
    useState<ModerationQueueResponse | null>(null);
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [moderatorComment, setModeratorComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  useEffect(() => {
    if (isGuest || !user?.canModerate) {
      router.push(APP_ROUTES.profile, 'back', 'replace');
    }
  }, [isGuest, router, user?.canModerate]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const normalizedQuery = searchInput.trim();
      if (normalizedQuery !== searchQuery) {
        setSearchQuery(normalizedQuery);
        setPage(1);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [searchInput, searchQuery]);

  const loadQueue = useCallback(async () => {
    if (isGuest || !user?.canModerate) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetchModerationQueue({
        status: activeFilter,
        page,
        pageSize,
        query: searchQuery,
      });

      setQueueResponse(response);
      setSelectedDraftId((currentSelectedId) => {
        if (
          currentSelectedId &&
          response.items.some((item) => item.id === currentSelectedId)
        ) {
          return currentSelectedId;
        }

        return response.items[0]?.id ?? null;
      });
    } catch (loadError) {
      setError(getModerationErrorMessage(loadError, i18n.moderationLoadError));
    } finally {
      setIsLoading(false);
    }
  }, [activeFilter, isGuest, page, searchQuery, user?.canModerate]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  useIonViewWillEnter(() => {
    void loadQueue();
  });

  const queue = queueResponse?.items ?? [];
  const total = queueResponse?.total ?? 0;
  const totalPages = queueResponse?.totalPages ?? 1;
  const hasNextPage = queueResponse?.hasNextPage ?? false;
  const hasPreviousPage = queueResponse?.hasPreviousPage ?? false;

  const selectedDraft = useMemo(
    () => queue.find((item) => item.id === selectedDraftId) ?? null,
    [queue, selectedDraftId],
  );

  useEffect(() => {
    setModeratorComment(selectedDraft?.moderatorComment ?? '');
  }, [selectedDraft?.id, selectedDraft?.moderatorComment]);

  const canReview = activeFilter === 'pending_review' && Boolean(selectedDraft);

  const handleClose = useCallback(() => {
    router.push(APP_ROUTES.profile, 'root', 'replace');
  }, [router]);

  const handleFilterSelect = useCallback((value: ModerationFilter) => {
    setActiveFilter(value);
    setPage(1);
  }, []);

  const handleReview = useCallback(
    async (config: ReviewActionConfig) => {
      if (!selectedDraft || !canReview) {
        return;
      }

      setIsSubmitting(true);
      setError('');

      try {
        const nextDraft = await reviewModerationDraft(selectedDraft.id, {
          action: config.action,
          comment: moderatorComment.trim() || config.defaultComment,
        });
        const remainingQueue = queue.filter(
          (item) => item.id !== selectedDraft.id,
        );

        setQueueResponse((prev) => {
          if (!prev) {
            return prev;
          }

          return {
            ...prev,
            items: remainingQueue,
            total: Math.max(0, prev.total - 1),
          };
        });

        if (remainingQueue.length === 0 && hasPreviousPage) {
          setPage((prev) => Math.max(1, prev - 1));
        }

        setSelectedDraftId((currentSelectedId) => {
          if (currentSelectedId !== selectedDraft.id) {
            return currentSelectedId;
          }

          return remainingQueue[0]?.id ?? null;
        });
        setModeratorComment('');
        success(
          config.action === 'approved'
            ? i18n.moderationApprovedNotice
            : config.action === 'needs_changes'
              ? i18n.moderationNeedsChangesNotice
              : i18n.moderationRejectedNotice,
        );

        if (nextDraft.status !== config.action) {
          setError(i18n.moderationReviewError);
          showError(i18n.moderationReviewError);
        }
      } catch (reviewError) {
        const message = getModerationErrorMessage(
          reviewError,
          i18n.moderationReviewError,
        );
        setError(message);
        showError(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      canReview,
      hasPreviousPage,
      moderatorComment,
      queue,
      selectedDraft,
      showError,
      success,
    ],
  );

  const moderationFilters: Array<{ value: ModerationFilter; label: string }> =
    useMemo(
      () => [
        { value: 'pending_review', label: i18n.authorStudioStatusPending },
        { value: 'needs_changes', label: i18n.authorStudioStatusNeedsChanges },
        { value: 'approved', label: i18n.authorStudioStatusApproved },
        { value: 'rejected', label: i18n.authorStudioStatusRejected },
      ],
      [],
    );

  return {
    activeFilter,
    moderationFilters,
    queue,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    selectedDraftId,
    setSelectedDraftId,
    selectedDraft,
    ingredients: selectedDraft?.ingredients ?? [],
    steps: selectedDraft?.steps ?? [],
    moderatorComment,
    setModeratorComment,
    isLoading,
    isSubmitting,
    error,
    searchInput,
    setSearchInput,
    searchQuery,
    page,
    setPage,
    canReview,
    handleClose,
    handleFilterSelect,
    handleReview,
    reviewActions,
  };
};
