import { Preferences } from '@capacitor/preferences';
import { IonPage } from '@ionic/react';
import { useEffect, useState } from 'react';
import { Redirect } from 'react-router-dom';
import { LANGUAGE_KEY } from '../../shared/types';

export const InitialRoute = () => {
  const [targetRoute, setTargetRoute] = useState<string | null>(null);

  useEffect(() => {
    const resolveRoute = async () => {
      try {
        const { value } = await Preferences.get({ key: LANGUAGE_KEY });
        setTargetRoute(value ? '/home' : '/choose-language');
      } catch {
        setTargetRoute('/choose-language');
      }
    };

    void resolveRoute();
  }, []);

  if (!targetRoute) {
    return <IonPage data-route="/" />;
  }

  return <Redirect to={targetRoute} />;
};
