import { useIonViewWillEnter } from '@ionic/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { APP_ROUTES } from '../../shared/constants/routes';
import {
  fetchModerationDraft,
  reviewModerationDraft,
  type ModerationQueueItem,
} from '../../shared/hooks/api/authors';
import { getModerationErrorMessage } from '../../shared/hooks/api/api-error-message';
import { useAuth } from '../../shared/hooks/use-auth';
import { useAppNavigation } from '../../shared/hooks/use-app-navigation';
import { i18n } from '../../shared/i18n/i18n';
import { useNotifications } from '../../shared/ui/notifications';
import type { ReviewActionConfig } from './useModerationPage';

export const useModerationDetail = () => {
  const { draftId } = useParams<{ draftId: string }>();
  const { back } = useAppNavigation();
  const { user, isGuest, isLoading: isAuthLoading } = useAuth();
  const { success, error: showError } = useNotifications();
  const [draft, setDraft] = useState<ModerationQueueItem | null>(null);
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  useEffect(() => {
    if (!isAuthLoading && (isGuest || !user?.canModerate)) back(APP_ROUTES.profile);
  }, [back, isAuthLoading, isGuest, user?.canModerate]);

  const loadDraft = useCallback(async () => {
    if (isAuthLoading || isGuest || !user?.canModerate) return;
    const id = ++requestId.current;
    setIsLoading(true);
    setError('');
    setDraft(null);
    try {
      const result = await fetchModerationDraft(draftId);
      if (id !== requestId.current) return;
      setDraft(result);
      setComment(result.moderatorComment ?? '');
    } catch (cause) {
      if (id === requestId.current) {
        setError(getModerationErrorMessage(cause, i18n.moderationLoadError));
      }
    } finally {
      if (id === requestId.current) setIsLoading(false);
    }
  }, [draftId, isAuthLoading, isGuest, user?.canModerate]);

  useEffect(() => {
    void loadDraft();
    return () => {
      requestId.current += 1;
    };
  }, [loadDraft]);
  useIonViewWillEnter(() => {
    void loadDraft();
  });

  const handleReview = async (config: ReviewActionConfig) => {
    if (!draft || draft.status !== 'pending_review' || isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    try {
      const result = await reviewModerationDraft(draft.id, {
        action: config.action,
        comment: comment.trim() || config.defaultComment,
      });
      if (result.status !== config.action) {
        throw new Error('Unexpected moderation status');
      }
      success(
        config.action === 'approved'
          ? i18n.moderationApprovedNotice
          : config.action === 'needs_changes'
            ? i18n.moderationNeedsChangesNotice
            : i18n.moderationRejectedNotice,
      );
      back(APP_ROUTES.moderation);
    } catch (cause) {
      const message = getModerationErrorMessage(
        cause,
        i18n.moderationReviewError,
      );
      setError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    draftId,
    draft,
    comment,
    setComment,
    isLoading,
    isSubmitting,
    error,
    handleReview,
    handleClose: () => back(APP_ROUTES.moderation),
  };
};
