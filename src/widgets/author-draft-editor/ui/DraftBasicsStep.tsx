import { i18n } from '../../../shared/i18n/i18n';
import type { AuthorDraftEditorState } from '../model/use-author-draft-editor';
import s from './AuthorDraftEditor.module.scss';

type Props = {
  editor: AuthorDraftEditorState;
};

export const DraftBasicsStep = ({ editor }: Props) => {
  const {
    form,
    editorStep,
    translationSections,
    canEdit,
    updateField,
    updateTranslationField,
  } = editor;

  return (
    <div hidden={editorStep !== 0} className={s.stepPanel}>
      <label className={s.field}>
        <span>{i18n.authorStudioDraftName}</span>
        <input
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          disabled={!canEdit}
        />
      </label>

      <label className={s.field}>
        <span>{i18n.authorDraftInfo}</span>
        <textarea
          value={form.info}
          onChange={(event) => updateField('info', event.target.value)}
          disabled={!canEdit}
          rows={4}
        />
      </label>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>{i18n.authorDraftTranslationsTitle}</h2>
          <p>{i18n.authorDraftTranslationsSubtitle}</p>
        </div>
        <div className={s.translationGrid}>
          {translationSections.map(({ language, title }) => {
            const translation = form.translations[language];

            return (
              <div key={language} className={s.translationCard}>
                <div className={s.translationTitle}>{title}</div>
                <label className={s.field}>
                  <span>{i18n.authorDraftTranslationName}</span>
                  <input
                    value={translation.name}
                    onChange={(event) =>
                      updateTranslationField(
                        language,
                        'name',
                        event.target.value,
                      )
                    }
                    disabled={!canEdit}
                    placeholder={i18n.authorDraftTranslationNamePlaceholder}
                  />
                </label>
                <label className={s.field}>
                  <span>{i18n.authorDraftTranslationInfo}</span>
                  <textarea
                    value={translation.info}
                    onChange={(event) =>
                      updateTranslationField(
                        language,
                        'info',
                        event.target.value,
                      )
                    }
                    disabled={!canEdit}
                    rows={3}
                    placeholder={i18n.authorDraftTranslationInfoPlaceholder}
                  />
                </label>
                <label className={s.field}>
                  <span>{i18n.authorDraftTranslationIngredients}</span>
                  <textarea
                    value={translation.ingredientsText}
                    onChange={(event) =>
                      updateTranslationField(
                        language,
                        'ingredientsText',
                        event.target.value,
                      )
                    }
                    disabled={!canEdit}
                    rows={5}
                    placeholder={
                      i18n.authorDraftTranslationIngredientsPlaceholder
                    }
                  />
                </label>
                <label className={s.field}>
                  <span>{i18n.authorDraftTranslationSteps}</span>
                  <textarea
                    value={translation.stepsText}
                    onChange={(event) =>
                      updateTranslationField(
                        language,
                        'stepsText',
                        event.target.value,
                      )
                    }
                    disabled={!canEdit}
                    rows={5}
                    placeholder={i18n.authorDraftTranslationStepsPlaceholder}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
