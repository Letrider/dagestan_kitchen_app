import { IonContent, IonPage } from '@ionic/react';
import { Header } from '../components/main';
import { i18n } from '../shared/i18n/i18n';
import {
  DraftBasicsStep,
  DraftCookingStep,
  DraftDetailsStep,
  DraftPhotoStep,
  useAuthorDraftEditor,
} from '../widgets/author-draft-editor';
import s from '../widgets/author-draft-editor/ui/AuthorDraftEditor.module.scss';

export const AuthorDraftEditor = () => {
  const editor = useAuthorDraftEditor();
  const {
    draftId,
    draft,
    form,
    isLoading,
    isSaving,
    isSubmitting,
    error,
    stepToDeleteId,
    setStepToDeleteId,
    editorStep,
    setEditorStep,
    editorSteps,
    canEdit,
    confirmRemoveStep,
    saveDraft,
    handleSubmit,
    handleClose,
  } = editor;

  return (
    <IonPage data-route={`/author/drafts/${draftId}`}>
      <Header
        currentState="dish"
        title={i18n.authorDraftEditorTitle}
        onExit={handleClose}
      />
      <IonContent fullscreen scrollY>
        <div className={s.body}>
          <section className={s.hero}>
            <h1>{form.name || i18n.authorDraftEditorTitle}</h1>
            <p>{i18n.authorDraftEditorSubtitle}</p>
            {draft?.status && <b>{draft.status}</b>}
          </section>

          {isLoading ? (
            <div className={s.state}>{i18n.authLoading}</div>
          ) : (
            <form
              className={s.form}
              onSubmit={(event) => event.preventDefault()}
            >
              {error && <div className={s.error}>{error}</div>}
              {draft?.moderatorComment && (
                <div className={s.comment}>
                  <strong>{i18n.authorDraftModeratorComment}</strong>
                  <span>{draft.moderatorComment}</span>
                </div>
              )}
              <nav className={s.stepper} aria-label="Шаги редактора">
                {editorSteps.map((label, index) => (
                  <button
                    key={label}
                    type="button"
                    className={
                      index === editorStep
                        ? s.stepperActive
                        : index < editorStep
                          ? s.stepperDone
                          : s.stepperItem
                    }
                    onClick={() => setEditorStep(index)}
                  >
                    <span>{index + 1}</span>
                    <small>{label}</small>
                  </button>
                ))}
              </nav>

              <DraftBasicsStep editor={editor} />

              <DraftDetailsStep editor={editor} />

              <DraftCookingStep editor={editor} />

              <DraftPhotoStep editor={editor} />

              <div hidden={editorStep !== 4} className={s.reviewPanel}>
                <strong>Проверьте рецепт перед отправкой</strong>
                <span>Название: {form.name || 'не указано'}</span>
                <span>
                  Ингредиентов:{' '}
                  {form.ingredients.filter((item) => item.name.trim()).length} ·
                  шагов: {form.steps.filter((item) => item.text.trim()).length}
                </span>
              </div>

              <div className={s.actions}>
                <button
                  type="button"
                  className={s.secondaryBtn}
                  onClick={() =>
                    editorStep === 0
                      ? handleClose()
                      : setEditorStep((current) => current - 1)
                  }
                >
                  {editorStep === 0 ? i18n.cookModePrevious : 'Назад'}
                </button>
                <button
                  type="button"
                  className={s.primaryBtn}
                  onClick={saveDraft}
                  disabled={!canEdit || isSaving}
                >
                  {isSaving ? i18n.profileSaving : i18n.profileSave}
                </button>
                <button
                  type="button"
                  className={s.submitBtn}
                  onClick={() =>
                    editorStep === editorSteps.length - 1
                      ? handleSubmit()
                      : setEditorStep((current) => current + 1)
                  }
                  disabled={!canEdit || isSaving || isSubmitting}
                >
                  {editorStep === editorSteps.length - 1
                    ? isSubmitting
                      ? i18n.profileSaving
                      : i18n.authorDraftSubmit
                    : 'Далее'}
                </button>
              </div>
            </form>
          )}
        </div>
      </IonContent>
      {stepToDeleteId && (
        <div
          className={s.confirmOverlay}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setStepToDeleteId(null);
            }
          }}
        >
          <div
            className={s.confirmCard}
            role="dialog"
            aria-modal="true"
          >
            <h2>{i18n.authorDraftDeleteStepTitle}</h2>
            <p>{i18n.authorDraftDeleteStepText}</p>
            <div className={s.confirmActions}>
              <button
                type="button"
                className={s.confirmCancel}
                onClick={() => setStepToDeleteId(null)}
              >
                {i18n.authorDraftDeleteStepCancel}
              </button>
              <button
                type="button"
                className={s.confirmDelete}
                onClick={confirmRemoveStep}
              >
                {i18n.authorDraftDeleteStepConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </IonPage>
  );
};
