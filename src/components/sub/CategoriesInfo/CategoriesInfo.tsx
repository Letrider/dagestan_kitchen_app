import { IonText } from '@ionic/react';
import { i18n } from '../../../shared/i18n/i18n';
import { CategoriesItem } from '../CategoriesItem/CategoriesItem';
import s from './CategoriesInfo.module.scss';

interface CategoriesInfoProps {
  categories: string[];
}

export const CategoriesInfo = ({ categories }: CategoriesInfoProps) => {
  return (
    <div className={s['container']}>
      <div className={s['textContainer']}>
        <IonText className={s['text']}>{i18n.categories}</IonText>
        <div className={s['line']} />
      </div>

      <div className={s['categories']}>
        {categories.map((category, key) => (
          <CategoriesItem key={key + '_' + category} title={category} />
        ))}
      </div>
    </div>
  );
};
