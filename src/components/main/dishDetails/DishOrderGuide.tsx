import s from '@/pages/Dish.module.scss';
import { useI18nLanguage } from '@/shared/hooks/use-i18n-language';
import { i18n } from '@/shared/i18n/i18n';
import { DishType } from '@/shared/types';
import { localizeCategoryList } from '@/shared/utils/dish-localization';

type DishOrderGuideProps = {
  dish: DishType;
};

export const DishOrderGuide = ({ dish }: DishOrderGuideProps) => {
  useI18nLanguage();
  const categoryHint = localizeCategoryList(dish.categories.slice(0, 2)).join(
    ', ',
  );
  const russianOrderPhrase =
    dish.orderPhraseRu || `Здравствуйте, можно ${dish.name.toLowerCase()}?`;

  return (
    <section className={s.orderGuide}>
      <div>
        <span>{i18n.orderGuideBadge}</span>
        <h2>{i18n.orderGuideTitle}</h2>
      </div>
      <p>{i18n.orderGuideText.replace('{dish}', dish.name)}</p>
      <div className={s.orderPhrase}>
        <strong>{i18n.orderGuidePhraseLabel}</strong>
        <q lang="ru">{russianOrderPhrase}</q>
        <small>{i18n.orderGuidePhraseHint}</small>
      </div>
      {categoryHint && (
        <p className={s.orderHint}>
          {i18n.orderGuideHint.replace('{categories}', categoryHint)}
        </p>
      )}
    </section>
  );
};
