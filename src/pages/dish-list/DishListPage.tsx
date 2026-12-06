import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { useParams } from 'react-router';
import { Header } from '../../components/main/header/Header';
import { APP_ROUTES } from '../../shared/constants/routes';
import { useI18nLanguage } from '../../shared/hooks/use-i18n-language';
import { categoryTitleMap } from '../../shared/i18n/i18n';
import { CategoryDishListContent } from '../../widgets/dish-list';

export const DishListPage: React.FC = () => {
  useI18nLanguage();
  const router = useIonRouter();
  const { category } = useParams<{ category: string }>();
  const categoryTitle = categoryTitleMap[category]?.() ?? category;

  return (
    <IonPage data-route={`/dish-list/${category}`}>
      <Header
        title={categoryTitle}
        currentState="dish"
        onExit={() => router.push(APP_ROUTES.home, 'back', 'replace')}
      />
      <IonContent fullscreen scrollY={true}>
        <CategoryDishListContent category={category} />
      </IonContent>
    </IonPage>
  );
};
