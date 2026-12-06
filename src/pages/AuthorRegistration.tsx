import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { useEffect, useState } from 'react';
import { Header } from '../components/main';
import { AppButton } from '../components/UI/AppButton';
import { APP_ROUTES } from '../shared/constants/routes';
import {
  checkAuthorDisplayName,
  registerAuthor,
} from '../shared/hooks/api/authors';
import { getAuthoringErrorMessage } from '../shared/hooks/api/api-error-message';
import { i18n } from '../shared/i18n/i18n';
import s from './AuthorRegistration.module.scss';

export const AuthorRegistration = () => {
  const router = useIonRouter();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [available, setAvailable] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const value = displayName.trim();
    if (value.length < 3) {
      setAvailable(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void checkAuthorDisplayName(value)
        .then((result) => setAvailable(result.available))
        .catch(() => setAvailable(null));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [displayName]);

  const submit = async () => {
    if (!available || saving) return;
    setSaving(true);
    try {
      await registerAuthor({
        displayName: displayName.trim(),
        bio: bio.trim() || undefined,
      });
      router.push(APP_ROUTES.authorStudio, 'root', 'replace');
    } catch (cause) {
      console.error(
        getAuthoringErrorMessage(cause, 'Не удалось зарегистрировать автора.'),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <IonPage data-route="/author/register">
      <Header
        currentState="dish"
        title="Стать автором"
        onExit={() => router.push(APP_ROUTES.profile, 'back', 'replace')}
      />
      <IonContent fullscreen>
        <main className={s.body}>
          <section className={s.hero}>
            <span>✦</span>
            <h1>Ваше имя в рецептах</h1>
            <p>
              Оно будет видно читателям и закрепится за вами. Изменить имя можно
              только через поддержку.
            </p>
          </section>
          <section className={s.card}>
            <label>
              Имя автора
              <input
                value={displayName}
                maxLength={80}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Например, Амина Ахмедова"
              />
            </label>
            {available !== null && (
              <p className={available ? s.available : s.taken}>
                {available ? '✓ Имя свободно' : 'Это имя уже занято'}
              </p>
            )}
            <label>
              О себе{' '}
              <textarea
                value={bio}
                maxLength={500}
                onChange={(event) => setBio(event.target.value)}
                rows={4}
                placeholder="Расскажите о своей кухне"
              />
            </label>
            <AppButton
              fullWidth
              onClick={() => void submit()}
              disabled={!available || saving}
            >
              {saving ? i18n.authLoading : 'Зарегистрировать автора'}
            </AppButton>
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
};
