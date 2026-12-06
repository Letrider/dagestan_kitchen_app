import { IonContent, IonPage } from '@ionic/react';
import { Header } from '../components/main';
import { i18n } from '../shared/i18n/i18n';
import { useRecipeImagePreview } from '../shared/hooks/use-recipe-image-preview';
import {
  localizeCategoryLabel,
  localizeRecipeSize,
} from '../shared/utils/dish-localization';
import {
  formatModerationDate,
  getModerationStatusLabel,
  type ReviewActionConfig,
  useModerationPage,
} from './hooks/useModerationPage';
import s from './Moderation.module.scss';

export const Moderation = () => {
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
    ingredients,
    steps,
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
  } = useModerationPage(reviewActions);
  const { preview: imagePreview, failed: imagePreviewFailed } =
    useRecipeImagePreview(selectedDraft?.imageUrl);

  return (
    <IonPage data-route="/moderation">
      <Header
        currentState="dish"
        title={i18n.moderationTitle}
        onExit={handleClose}
      />
      <IonContent fullscreen scrollY>
        <div className={s.body}>
          <section className={s.hero}>
            <h1>{i18n.moderationTitle}</h1>
            <p>{i18n.moderationSubtitle}</p>
          </section>

          <section className={s.filters}>
            {moderationFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={
                  filter.value === activeFilter
                    ? s.filterBtnActive
                    : s.filterBtn
                }
                onClick={() => handleFilterSelect(filter.value)}
                disabled={isLoading || isSubmitting}
              >
                {filter.label}
              </button>
            ))}
          </section>

          <section className={s.toolbar}>
            <label className={s.searchField}>
              <span>{i18n.moderationSearchLabel}</span>
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={i18n.moderationSearchPlaceholder}
                disabled={isSubmitting}
              />
            </label>
            <div className={s.summaryCard}>
              <strong>{total}</strong>
              <span>{i18n.moderationResultsLabel}</span>
            </div>
          </section>

          {error && <div className={s.errorBox}>{error}</div>}

          <div className={s.layout}>
            <section className={s.queueColumn}>
              <div className={s.queueHeader}>
                <div className={s.sectionTitle}>
                  {i18n.moderationQueueTitle}
                </div>
                <small className={s.pageIndicator}>
                  {i18n.moderationPageLabel
                    .replace('{page}', String(page))
                    .replace('{totalPages}', String(totalPages))}
                </small>
              </div>
              {!isLoading && queue.length === 0 && (
                <div className={s.emptyState}>
                  <strong>{i18n.moderationEmptyTitle}</strong>
                  <span>
                    {searchQuery
                      ? i18n.moderationEmptySearchText
                      : i18n.moderationEmptyText}
                  </span>
                </div>
              )}

              {queue.map((draft) => (
                <button
                  key={draft.id}
                  type="button"
                  className={
                    draft.id === selectedDraftId
                      ? s.queueCardActive
                      : s.queueCard
                  }
                  onClick={() => setSelectedDraftId(draft.id)}
                >
                  <div className={s.queueCardHead}>
                    <strong>{draft.name}</strong>
                    <b>{getModerationStatusLabel(draft.status)}</b>
                  </div>
                  <span>{draft.author.displayName}</span>
                  <small>
                    {formatModerationDate(draft.submittedAt ?? draft.updatedAt)}
                  </small>
                </button>
              ))}

              <div className={s.paginationRow}>
                <button
                  type="button"
                  className={s.paginationBtn}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={!hasPreviousPage || isLoading || isSubmitting}
                >
                  {i18n.moderationPrevPage}
                </button>
                <button
                  type="button"
                  className={s.paginationBtn}
                  onClick={() => setPage((prev) => prev + 1)}
                  disabled={!hasNextPage || isLoading || isSubmitting}
                >
                  {i18n.moderationNextPage}
                </button>
              </div>
            </section>

            <section className={s.detailsColumn}>
              <div className={s.sectionTitle}>
                {i18n.moderationDetailsTitle}
              </div>
              {selectedDraft ? (
                <div className={s.detailCard}>
                  <div className={s.detailHeader}>
                    <div>
                      <h2>{selectedDraft.name}</h2>
                      <p>{selectedDraft.author.displayName}</p>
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
                      {ingredients.map((ingredient, index) => (
                        <li key={`${selectedDraft.id}-ingredient-${index}`}>
                          {ingredient}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className={s.contentSection}>
                    <h3>{i18n.authorDraftSteps}</h3>
                    <ol className={s.contentList}>
                      {steps.map((step, index) => (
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

                  <section className={s.contentSection}>
                    <h3>{i18n.moderationHistoryTitle}</h3>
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
                              <small>
                                {formatModerationDate(event.createdAt)}
                              </small>
                            </div>
                            {event.comment && <p>{event.comment}</p>}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className={s.mutedText}>
                        {i18n.moderationHistoryEmpty}
                      </p>
                    )}
                  </section>

                  {canReview && (
                    <section className={s.reviewCard}>
                      <label className={s.commentField}>
                        <span>{i18n.moderationCommentLabel}</span>
                        <textarea
                          value={moderatorComment}
                          onChange={(event) =>
                            setModeratorComment(event.target.value)
                          }
                          placeholder={i18n.moderationCommentPlaceholder}
                          rows={4}
                          disabled={isSubmitting}
                        />
                      </label>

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
                </div>
              ) : (
                <div className={s.emptyState}>
                  <strong>{i18n.moderationSelectTitle}</strong>
                  <span>{i18n.moderationSelectText}</span>
                </div>
              )}
            </section>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};
