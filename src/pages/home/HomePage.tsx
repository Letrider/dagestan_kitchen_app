import type { RefresherCustomEvent } from '@ionic/react';
import {
  IonContent,
  IonPage,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/react';
import { Header } from '../../components/main';
import { i18n } from '../../shared/i18n/i18n';
import { useHomeContent } from '../../widgets/home/hooks';
import { HomeContent } from '../../widgets/home';

export const HomePage: React.FC = () => {
  const homeContent = useHomeContent();

  const handleRefresh = async (event: RefresherCustomEvent) => {
    try {
      await homeContent.refresh();
    } finally {
      event.detail.complete();
    }
  };

  return (
    <IonPage data-route="/home">
      <Header currentState="main" title={i18n.routeHome} />
      <IonContent fullscreen scrollY={true}>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>
        <HomeContent {...homeContent} />
      </IonContent>
    </IonPage>
  );
};
