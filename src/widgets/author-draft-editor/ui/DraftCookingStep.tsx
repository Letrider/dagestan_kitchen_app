import { i18n } from '../../../shared/i18n/i18n';
import { createId, onlyDigits } from '../model/draft-form';
import type { AuthorDraftEditorState } from '../model/use-author-draft-editor';
import s from './AuthorDraftEditor.module.scss';

type Props = {
  editor: AuthorDraftEditorState;
};

export const DraftCookingStep = ({ editor }: Props) => {
  const {
    form,
    editorStep,
    canEdit,
    updateField,
    updateStep,
    requestRemoveStep,
    setForm,
  } = editor;

  return (
    <div hidden={editorStep !== 2} className={s.stepPanel}>
      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>{i18n.authorDraftSteps}</h2>
          <p>{i18n.authorDraftStepsHint}</p>
        </div>
        <div className={s.list}>
          {form.steps.map((step, index) => (
            <div key={step.id} className={s.stepRow}>
              <div className={s.itemBadge}>{index + 1}</div>
              <label className={`${s.compactField} ${s.stepTextField}`}>
                <span>{i18n.authorDraftStepText}</span>
                <textarea
                  value={step.text}
                  onChange={(event) =>
                    updateStep(step.id, { text: event.target.value })
                  }
                  disabled={!canEdit}
                  rows={3}
                  placeholder={i18n.authorDraftStepText}
                />
              </label>
              <label className={`${s.compactField} ${s.stepTimeField}`}>
                <span>{i18n.authorDraftStepSecondsShort}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  pattern="[0-9]*"
                  value={step.seconds}
                  onChange={(event) =>
                    updateStep(step.id, {
                      seconds: onlyDigits(event.target.value),
                    })
                  }
                  disabled={!canEdit}
                />
              </label>
              <button
                type="button"
                className={s.removeBtn}
                onClick={() => requestRemoveStep(step.id)}
                disabled={!canEdit || form.steps.length <= 1}
              >
                {i18n.authorDraftRemove}
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className={s.addBtn}
          onClick={() =>
            setForm((prev) => ({
              ...prev,
              steps: [...prev.steps, { id: createId(), text: '', seconds: '' }],
            }))
          }
          disabled={!canEdit}
        >
          {i18n.authorDraftAddStep}
        </button>
      </section>

      <label className={s.field}>
        <span>{i18n.authorDraftOrderPhrase}</span>
        <input
          value={form.orderPhraseRu}
          onChange={(event) => updateField('orderPhraseRu', event.target.value)}
          disabled={!canEdit}
        />
      </label>
    </div>
  );
};
