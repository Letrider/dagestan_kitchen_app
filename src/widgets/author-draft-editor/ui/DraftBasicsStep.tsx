import { i18n } from '../../../shared/i18n/i18n';
import { LineInputs } from '../../../shared/ui/line-inputs/LineInputs';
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

      <LineInputs
        label={i18n.authorDraftInfo}
        value={form.info}
        onChange={(value) => updateField('info', value)}
        disabled={!canEdit}
      />

      <details className={`${s.section} ${s.translations}`}>
        <summary>{i18n.authorDraftTranslationsTitle}</summary>
        <div className={s.sectionHead}>
          <p>{i18n.authorDraftTranslationsSubtitle}</p>
        </div>
        <div className={s.translationGrid}>
          {translationSections.map(({ language, title }) => {
            const translation = form.translations[language];

            return (
              <div
                key={language}
                className={s.translationCard}
                role="group"
                aria-label={title}
              >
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
                <LineInputs
                  label={i18n.authorDraftTranslationInfo}
                  value={translation.info}
                  onChange={(value) =>
                    updateTranslationField(language, 'info', value)
                  }
                  disabled={!canEdit}
                  placeholder={i18n.authorDraftTranslationInfoPlaceholder}
                />
                <LineInputs
                  label={i18n.authorDraftTranslationIngredients}
                  value={translation.ingredientsText}
                  onChange={(value) =>
                    updateTranslationField(language, 'ingredientsText', value)
                  }
                  disabled={!canEdit}
                  placeholder={
                    i18n.authorDraftTranslationIngredientsPlaceholder
                  }
                />
                <LineInputs
                  label={i18n.authorDraftTranslationSteps}
                  value={translation.stepsText}
                  onChange={(value) =>
                    updateTranslationField(language, 'stepsText', value)
                  }
                  disabled={!canEdit}
                  placeholder={i18n.authorDraftTranslationStepsPlaceholder}
                />
              </div>
            );
          })}
        </div>
      </details>
    </div>
  );
};
