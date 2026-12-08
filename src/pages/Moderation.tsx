import { IonContent, IonPage } from '@ionic/react';
import { Header } from '../components/main';
import { i18n } from '../shared/i18n/i18n';
import {
  formatModerationDate,
  getModerationStatusLabel,
  useModerationPage,
} from './hooks/useModerationPage';
import s from './Moderation.module.scss';

export const Moderation = () => {
  const {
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
    handleClose,
    selectFilter,
    openDraft,
  } = useModerationPage();

  return (
    <IonPage data-route="/moderation">
      <Header
        currentState="dish"
        title={i18n.moderationTitle}
        onExit={handleClose}
      />
      <IonContent fullscreen scrollY>
        <main className={s.body}>
          <div className={s.searchField}>
            <label htmlFor="moderation-search">
              {i18n.moderationSearchLabel}
            </label>
            <input
              id="moderation-search"
              type="search"
              maxLength={120}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={i18n.moderationSearchPlaceholder}
              aria-describedby="moderation-search-hint"
            />
            <small id="moderation-search-hint">
              {i18n.moderationSearchHint}
            </small>
          </div>

          <nav className={s.filters} aria-label={i18n.moderationFilterLabel}>
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={
                  filter.value === activeFilter
                    ? s.filterBtnActive
                    : s.filterBtn
                }
                onClick={() => selectFilter(filter.value)}
                aria-pressed={filter.value === activeFilter}
              >
                {filter.label}
              </button>
            ))}
          </nav>

          {error && (
            <div className={s.errorBox} role="alert">
              {error}
            </div>
          )}
          {isLoading && (
            <div className={s.mutedText} role="status">
              {i18n.authLoading}
            </div>
          )}
          {!isLoading && !error && response && (
            <section className={s.queueColumn}>
              <div className={s.queueHeader}>
                <span className={s.sectionTitle}>
                  {i18n.moderationResultsLabel}: {response.total}
                </span>
                <small className={s.pageIndicator}>
                  {i18n.moderationPageLabel
                    .replace('{page}', String(page))
                    .replace('{totalPages}', String(response.totalPages))}
                </small>
              </div>
              {response.items.length === 0 && (
                <div className={s.emptyState}>
                  <strong>{i18n.moderationEmptyTitle}</strong>
                  {searchQuery && <span>{i18n.moderationEmptySearchText}</span>}
                </div>
              )}
              {response.items.map((draft) => (
                <button
                  key={draft.id}
                  type="button"
                  className={s.queueCard}
                  onClick={() => openDraft(draft.id)}
                >
                  <div className={s.queueCardHead}>
                    <strong>{draft.name}</strong>
                    <b>{getModerationStatusLabel(draft.status)}</b>
                  </div>
                  <span>{draft.author.displayName}</span>
                  {draft.user?.name &&
                    draft.user.name !== draft.author.displayName && (
                      <small>
                        {i18n.moderationAccountName}: {draft.user.name}
                      </small>
                    )}
                  <small>
                    {formatModerationDate(draft.submittedAt ?? draft.updatedAt)}
                  </small>
                </button>
              ))}
              {response.totalPages > 1 && (
                <div className={s.paginationRow}>
                  <button
                    type="button"
                    className={s.paginationBtn}
                    onClick={() => setPage((prev) => prev - 1)}
                    disabled={!response.hasPreviousPage}
                  >
                    {i18n.moderationPrevPage}
                  </button>
                  <button
                    type="button"
                    className={s.paginationBtn}
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={!response.hasNextPage}
                  >
                    {i18n.moderationNextPage}
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
      </IonContent>
    </IonPage>
  );
};
