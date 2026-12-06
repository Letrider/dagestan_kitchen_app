import { i18n } from '../../../shared/i18n/i18n';
import {
  approvedRecipeCategories,
  localizeCategoryLabel,
} from '../../../shared/utils/dish-localization';
import { units, onlyDigits, parseIngredient } from '../model/draft-form';
import type { AuthorDraftEditorState } from '../model/use-author-draft-editor';
import s from './AuthorDraftEditor.module.scss';

type Props = {
  editor: AuthorDraftEditorState;
};

export const DraftDetailsStep = ({ editor }: Props) => {
  const {
    form,
    editorStep,
    sizeOptions,
    canEdit,
    updateField,
    toggleCategory,
    updateIngredient,
    removeIngredient,
    setForm,
  } = editor;

  return (
    <div hidden={editorStep !== 1} className={s.stepPanel}>
      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>{i18n.authorDraftCategories}</h2>
          <p>{i18n.authorDraftCategoriesApprovedHint}</p>
        </div>
        <div className={s.chips}>
          {approvedRecipeCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                form.categories.includes(category) ? s.chipActive : s.chip
              }
              onClick={() => toggleCategory(category)}
              disabled={!canEdit}
            >
              {localizeCategoryLabel(category)}
            </button>
          ))}
        </div>
      </section>

      <div className={s.grid}>
        <label className={s.field}>
          <span>{i18n.authorDraftTime}</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            pattern="[0-9]*"
            value={form.timeText}
            onChange={(event) =>
              updateField('timeText', onlyDigits(event.target.value))
            }
            disabled={!canEdit}
          />
        </label>
        <label className={s.field}>
          <span>{i18n.authorDraftPersons}</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            pattern="[0-9]*"
            value={form.personsText}
            onChange={(event) =>
              updateField('personsText', onlyDigits(event.target.value))
            }
            disabled={!canEdit}
            placeholder={i18n.authorDraftPersonsHint}
          />
        </label>
      </div>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>{i18n.authorDraftSize}</h2>
          <p>{i18n.authorDraftSizeHint}</p>
        </div>
        <div className={s.segmented}>
          {sizeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={
                form.size === option.value ? s.segmentActive : s.segment
              }
              onClick={() => updateField('size', option.value)}
              disabled={!canEdit}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>{i18n.authorDraftIngredients}</h2>
          <p>{i18n.authorDraftIngredientsHint}</p>
        </div>
        <div className={s.list}>
          {form.ingredients.map((ingredient, index) => (
            <div key={ingredient.id} className={s.ingredientRow}>
              <div className={s.itemBadge}>{index + 1}</div>
              <label className={`${s.compactField} ${s.ingredientNameField}`}>
                <span>{i18n.authorDraftIngredientName}</span>
                <input
                  value={ingredient.name}
                  onChange={(event) =>
                    updateIngredient(ingredient.id, {
                      name: event.target.value,
                    })
                  }
                  disabled={!canEdit}
                  placeholder={`${i18n.authorDraftIngredientName} ${index + 1}`}
                />
              </label>
              <label className={`${s.compactField} ${s.ingredientAmountField}`}>
                <span>{i18n.authorDraftIngredientAmount}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={ingredient.amount}
                  onChange={(event) =>
                    updateIngredient(ingredient.id, {
                      amount: event.target.value.replace(/[^\d.,]/g, ''),
                    })
                  }
                  disabled={!canEdit}
                  placeholder="0"
                />
              </label>
              <label className={`${s.compactField} ${s.ingredientUnitField}`}>
                <span>{i18n.authorDraftIngredientUnit}</span>
                <select
                  value={ingredient.unit}
                  onChange={(event) =>
                    updateIngredient(ingredient.id, {
                      unit: event.target.value,
                    })
                  }
                  disabled={!canEdit}
                >
                  <option value="">{i18n.authorDraftIngredientUnit}</option>
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className={s.removeBtn}
                onClick={() => removeIngredient(ingredient.id)}
                disabled={!canEdit || form.ingredients.length <= 1}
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
              ingredients: [...prev.ingredients, parseIngredient('')],
            }))
          }
          disabled={!canEdit}
        >
          {i18n.authorDraftAddIngredient}
        </button>
      </section>
    </div>
  );
};
