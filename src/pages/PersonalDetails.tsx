import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { useEffect, useState } from 'react';
import { Header } from '../components/main';
import { AppButton } from '../components/UI/AppButton';
import { APP_ROUTES } from '../shared/constants/routes';
import { i18n } from '../shared/i18n/i18n';
import { useProfilePage } from './hooks/useProfilePage';
import s from './PersonalDetails.module.scss';

export const PersonalDetails = () => {
  const router = useIonRouter();
  const {
    settings,
    isSaving,
    isSettingsLoaded,
    displayedName,
    initials,
    updateField,
    handleSave,
  } = useProfilePage();
  const [initialDetails, setInitialDetails] = useState<{
    name: string;
    city: string;
  } | null>(null);
  const [touched, setTouched] = useState({ name: false, city: false });

  useEffect(() => {
    if (isSettingsLoaded && !initialDetails) {
      setInitialDetails({ name: settings.name, city: settings.city });
    }
  }, [initialDetails, isSettingsLoaded, settings.city, settings.name]);

  const hasChanges = Boolean(
    initialDetails &&
      (initialDetails.name !== settings.name ||
        initialDetails.city !== settings.city),
  );
  const isLengthValid = (value: string) =>
    value.trim().length >= 2 && value.trim().length <= 80;
  const nameInvalid = !isLengthValid(settings.name);
  const cityInvalid = !isLengthValid(settings.city);
  const isValid = !nameInvalid && !cityInvalid;
  const save = async () => {
    setTouched({ name: true, city: true });
    if (!hasChanges || !isValid) return;
    await handleSave();
    router.push(APP_ROUTES.profile, 'back', 'replace');
  };

  return (
    <IonPage data-route="/profile/personal">
      <Header
        currentState="dish"
        title={i18n.routeUser}
        onExit={() => router.push(APP_ROUTES.profile, 'back', 'replace')}
      />
      <IonContent fullscreen scrollY>
        <main className={s.page}>
          <header className={s.identity}>
            <p
              className={s.avatar}
              aria-label={`${i18n.profileAvatarLabel}: ${displayedName}`}
            >
              {initials}
            </p>
            <h1 className={s.name}>{displayedName}</h1>
            <p className={s.avatarHint}>{i18n.profileAvatarComingSoon}</p>
            <AppButton variant="secondary" size="sm" disabled>
              {i18n.profileAvatarChange}
            </AppButton>
          </header>

          <section className={s.fields}>
            <label className={s.field}>
              <span className={s.fieldLabel}>{i18n.profileNameLabel}</span>
              <input
                aria-invalid={touched.name && nameInvalid}
                maxLength={80}
                value={settings.name}
                onBlur={() =>
                  setTouched((current) => ({ ...current, name: true }))
                }
                onChange={(event) => updateField('name', event.target.value)}
                placeholder={i18n.profileNamePlaceholder}
              />
              {touched.name && nameInvalid && (
                <small className={s.fieldError}>
                  {i18n.profileNameValidation}
                </small>
              )}
            </label>
            <label className={s.field}>
              <span className={s.fieldLabel}>{i18n.profileCityLabel}</span>
              <input
                aria-invalid={touched.city && cityInvalid}
                maxLength={80}
                value={settings.city}
                onBlur={() =>
                  setTouched((current) => ({ ...current, city: true }))
                }
                onChange={(event) => updateField('city', event.target.value)}
                placeholder={i18n.profileCityPlaceholder}
              />
              {touched.city && cityInvalid && (
                <small className={s.fieldError}>
                  {i18n.profileCityValidation}
                </small>
              )}
            </label>
          </section>

          <footer className={s.footer}>
            <AppButton
              fullWidth
              onClick={() => void save()}
              disabled={isSaving || !hasChanges || !isValid}
            >
              {isSaving ? i18n.profileSaving : i18n.save}
            </AppButton>
          </footer>
        </main>
      </IonContent>
    </IonPage>
  );
};
