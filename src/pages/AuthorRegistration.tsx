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
  const [checkedName, setCheckedName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const value = displayName.trim();
    if (value.length < 3) {
      setAvailable(null);
      setCheckedName('');
      return;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      void checkAuthorDisplayName(value)
        .then((result) => {
          if (active) {
            setAvailable(result.available);
            setCheckedName(value);
            setError('');
          }
        })
        .catch((cause) => {
          if (active) {
            setAvailable(null);
            setCheckedName('');
            setError(
              getAuthoringErrorMessage(
                cause,
                i18n.authorRegistrationCheckError,
              ),
            );
          }
        });
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [displayName]);

  const submit = async () => {
    if (!available || checkedName !== displayName.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      await registerAuthor({
        displayName: displayName.trim(),
        bio: bio.trim() || undefined,
      });
      router.push(APP_ROUTES.authorStudio, 'root', 'replace');
    } catch (cause) {
      setError(getAuthoringErrorMessage(cause, i18n.authorRegistrationError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <IonPage data-route="/author/register">
      <Header
        currentState="dish"
        title={i18n.authorRegistrationTitle}
        onExit={() => router.push(APP_ROUTES.profile, 'back', 'replace')}
      />
      <IonContent fullscreen>
        <main className={s.body}>
          <section className={s.hero}>
            <span>✦</span>
            <h1>{i18n.authorRegistrationHeading}</h1>
            <p>{i18n.authorRegistrationHint}</p>
          </section>
          <section className={s.card}>
            <label>
              {i18n.authorRegistrationName}
              <input
                value={displayName}
                maxLength={80}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder={i18n.authorRegistrationNamePlaceholder}
              />
            </label>
            {available !== null && checkedName === displayName.trim() && (
              <p className={available ? s.available : s.taken}>
                {available
                  ? i18n.authorRegistrationAvailable
                  : i18n.authorRegistrationTaken}
              </p>
            )}
            <label>
              {i18n.authorRegistrationBio}{' '}
              <input
                value={bio}
                maxLength={500}
                onChange={(event) => setBio(event.target.value)}
                placeholder={i18n.authorRegistrationBioPlaceholder}
              />
            </label>
            {error && (
              <p className={s.taken} role="alert">
                {error}
              </p>
            )}
            <AppButton
              fullWidth
              onClick={() => void submit()}
              disabled={
                !available || checkedName !== displayName.trim() || saving
              }
            >
              {saving ? i18n.authLoading : i18n.authorRegistrationSubmit}
            </AppButton>
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
};
