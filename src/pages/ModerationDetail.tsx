import { IonContent, IonPage } from '@ionic/react';
import { Header } from '../components/main';
import { i18n } from '../shared/i18n/i18n';
import { useRecipeImagePreview } from '../shared/hooks/use-recipe-image-preview';
import { LineInputs } from '../shared/ui/line-inputs/LineInputs';
import {
  localizeCategoryLabel,
  localizeRecipeSize,
} from '../shared/utils/dish-localization';
import {
  formatModerationDate,
  getModerationStatusLabel,
  type ReviewActionConfig,
} from './hooks/useModerationPage';
import { useModerationDetail } from './hooks/useModerationDetail';
import s from './Moderation.module.scss';

export const ModerationDetail = () => {
  const reviewActions: ReviewActionConfig[] = [
    {
      action: 'approved',
      label: i18n.moderationApprove,
      className: s.approveBtn,
      defaultComment: i18n.moderationApproveDefaultComment,
    },
    {
      action: 'needs_changes',
      label: i18n.moderationNeedsChanges,
      className: s.needsChangesBtn,
      defaultComment: i18n.moderationNeedsChangesDefaultComment,
    },
    {
      action: 'rejected',
      label: i18n.moderationReject,
      className: s.rejectBtn,
      defaultComment: i18n.moderationRejectDefaultComment,
    },
  ];

  const {
    draftId,
    draft: selectedDraft,
    comment: moderatorComment,
    setComment: setModeratorComment,
    isLoading,
    isSubmitting,
    error,
    handleClose,
    handleReview,
  } = useModerationDetail();
  const { preview: imagePreview, failed: imagePreviewFailed } =
    useRecipeImagePreview(selectedDraft?.imageUrl);

  return (
    <IonPage data-route={`/moderation/${draftId}`}>
      <Header
        currentState="dish"
        title={i18n.moderationDetailsTitle}
        onExit={handleClose}
      />
      <IonContent fullscreen scrollY>
        <main className={s.body}>
          {error && (
            <div className={s.errorBox} role="alert">
              {error}
            </div>
          )}
          {isLoading && <div role="status">{i18n.authLoading}</div>}
          {!isLoading && selectedDraft && (
            <div className={s.detailCard}>
              <div className={s.detailHeader}>
                <div>
                  <h2>{selectedDraft.name}</h2>
                  <p>{selectedDraft.author.displayName}</p>
                  {selectedDraft.user?.name &&
                    selectedDraft.user.name !==
                      selectedDraft.author.displayName && (
                      <p>
                        {i18n.moderationAccountName}: {selectedDraft.user.name}
                      </p>
                    )}
                </div>
                <span className={s.statusPill}>
                  {getModerationStatusLabel(selectedDraft.status)}
                </span>
              </div>

              {imagePreview && (
                <img
                  className={s.recipeImage}
                  src={imagePreview}
                  alt={i18n.authorDraftPhoto}
                />
              )}
              {imagePreviewFailed && (
                <p role="alert">{i18n.authorDraftImagePreviewError}</p>
              )}

              <div className={s.metaGrid}>
                <div className={s.metaItem}>
                  <span>{i18n.moderationSubmittedAt}</span>
                  <strong>
                    {formatModerationDate(
                      selectedDraft.submittedAt ?? selectedDraft.updatedAt,
                    )}
                  </strong>
                </div>
                <div className={s.metaItem}>
                  <span>{i18n.authorDraftTime}</span>
                  <strong>
                    {selectedDraft.time
                      ? `${selectedDraft.time} ${i18n.minute}`
                      : '—'}
                  </strong>
                </div>
                <div className={s.metaItem}>
                  <span>{i18n.authorDraftPersons}</span>
                  <strong>{selectedDraft.persons ?? '—'}</strong>
                </div>
                <div className={s.metaItem}>
                  <span>{i18n.authorDraftSize}</span>
                  <strong>
                    {selectedDraft.size
                      ? localizeRecipeSize(selectedDraft.size)
                      : '—'}
                  </strong>
                </div>
              </div>

              {selectedDraft.info && (
                <section className={s.contentSection}>
                  <h3>{i18n.authorDraftInfo}</h3>
                  <p>{selectedDraft.info}</p>
                </section>
              )}

              {selectedDraft.categories &&
                selectedDraft.categories.length > 0 && (
                  <section className={s.contentSection}>
                    <h3>{i18n.authorDraftCategories}</h3>
                    <div className={s.tags}>
                      {selectedDraft.categories.map((category) => (
                        <span key={category} className={s.tag}>
                          {localizeCategoryLabel(category)}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

              <section className={s.contentSection}>
                <h3>{i18n.authorDraftIngredients}</h3>
                <ul className={s.contentList}>
                  {(selectedDraft.ingredients ?? []).map(
                    (ingredient, index) => (
                      <li key={`${selectedDraft.id}-ingredient-${index}`}>
                        {ingredient}
                      </li>
                    ),
                  )}
                </ul>
              </section>

              <section className={s.contentSection}>
                <h3>{i18n.authorDraftSteps}</h3>
                <ol className={s.contentList}>
                  {(selectedDraft.steps ?? []).map((step, index) => (
                    <li key={`${selectedDraft.id}-step-${index}`}>
                      <span>{step}</span>
                      {selectedDraft.stepSeconds?.[index] ? (
                        <small>
                          {selectedDraft.stepSeconds[index]}{' '}
                          {i18n.authorDraftStepSecondsShort}
                        </small>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>

              {selectedDraft.orderPhraseRu && (
                <section className={s.contentSection}>
                  <h3>{i18n.authorDraftOrderPhrase}</h3>
                  <p>{selectedDraft.orderPhraseRu}</p>
                </section>
              )}

              {selectedDraft.status === 'pending_review' && (
                <section className={s.reviewCard}>
                  <LineInputs
                    label={i18n.moderationCommentLabel}
                    value={moderatorComment}
                    onChange={setModeratorComment}
                    placeholder={i18n.moderationCommentPlaceholder}
                    disabled={isSubmitting}
                  />

                  <div className={s.actionRow}>
                    {reviewActions.map((action) => (
                      <button
                        key={action.action}
                        type="button"
                        className={action.className ?? ''}
                        onClick={() => void handleReview(action)}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? i18n.profileSaving : action.label}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <details className={s.historyDetails}>
                <summary>{i18n.moderationHistoryTitle}</summary>
                {selectedDraft.moderationEvents.length > 0 ? (
                  <div className={s.historyList}>
                    {selectedDraft.moderationEvents.map((event) => (
                      <div key={event.id} className={s.historyCard}>
                        <div className={s.historyHead}>
                          <strong>
                            {getModerationStatusLabel(
                              event.action === 'submitted'
                                ? 'pending_review'
                                : event.action,
                            )}
                          </strong>
                          <small>{formatModerationDate(event.createdAt)}</small>
                        </div>
                        {event.comment && <p>{event.comment}</p>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={s.mutedText}>{i18n.moderationHistoryEmpty}</p>
                )}
              </details>
            </div>
          )}
        </main>
      </IonContent>
    </IonPage>
  );
};
