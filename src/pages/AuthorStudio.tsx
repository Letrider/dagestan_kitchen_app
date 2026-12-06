import { IonContent, IonPage } from '@ionic/react';
import { Header } from '../components/main';
import { AppButton } from '../components/UI/AppButton';
import { i18n } from '../shared/i18n/i18n';
import {
  getAuthorStudioStatusLabel,
  useAuthorStudioPage,
} from './hooks/useAuthorStudioPage';
import s from './AuthorStudio.module.scss';

export const AuthorStudio = () => {
  const {
    draftName,
    setDraftName,
    isLoading,
    isCreating,
    error,
    sortedDrafts,
    handleCreateDraft,
    handleClose,
    openDraft,
  } = useAuthorStudioPage();
  const pendingCount = sortedDrafts.filter(
    (draft) => draft.status === 'pending_review',
  ).length;
  const publishedCount = sortedDrafts.filter(
    (draft) => draft.status === 'approved',
  ).length;

  return (
    <IonPage data-route="/author">
      <Header
        currentState="dish"
        title={i18n.authorStudioTitle}
        onExit={handleClose}
      />
      <IonContent fullscreen scrollY>
        <div className={s.body}>
          <section className={s.hero}>
            <span className={s.heroBadge}>✦ Автор</span>
            <h1>{i18n.authorStudioTitle}</h1>
            <p>{i18n.authorStudioSubtitle}</p>
            <div className={s.overview}>
              <div>
                <strong>{sortedDrafts.length}</strong>
                <span>Всего рецептов</span>
              </div>
              <div>
                <strong>{pendingCount}</strong>
                <span>На проверке</span>
              </div>
              <div>
                <strong>{publishedCount}</strong>
                <span>Опубликовано</span>
              </div>
            </div>
          </section>

          <section className={s.card}>
            <h2>{i18n.authorStudioNewDraft}</h2>
            <label className={s.field}>
              <span>{i18n.authorStudioDraftName}</span>
              <input
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                placeholder={i18n.authorStudioDraftNamePlaceholder}
              />
            </label>
            <AppButton
              fullWidth
              onClick={handleCreateDraft}
              disabled={isCreating || !draftName.trim()}
            >
              {isCreating ? i18n.authLoading : i18n.authorStudioCreateDraft}
            </AppButton>
          </section>

          {error && <div className={s.errorBox}>{error}</div>}

          <section className={s.drafts}>
            {!isLoading && sortedDrafts.length === 0 && (
              <div className={s.emptyState}>
                <strong>{i18n.authorStudioEmptyTitle}</strong>
                <span>{i18n.authorStudioEmptyText}</span>
              </div>
            )}

            {sortedDrafts.map((draft) => (
              <button
                key={draft.id}
                type="button"
                className={s.draftCard}
                onClick={() => openDraft(draft.id)}
              >
                <div>
                  <h2>{draft.name}</h2>
                  <span>{new Date(draft.updatedAt).toLocaleDateString()}</span>
                </div>
                <b>{getAuthorStudioStatusLabel(draft.status)}</b>
              </button>
            ))}
          </section>
        </div>
      </IonContent>
    </IonPage>
  );
};
