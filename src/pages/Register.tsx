import { IonContent, IonPage } from '@ionic/react';
import { LogoIcon } from '../components/icons/LogoIcon/LogoIcon';
import { i18n } from '../shared/i18n/i18n';
import { IconButton } from '@/shared/ui/IconButton';
import { CloseIcon } from '@/shared/ui/icons';
import { useRegisterPage } from './hooks/useRegisterPage';
import s from './Auth.module.scss';

export const Register = () => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    repeatPassword,
    setRepeatPassword,
    name,
    setName,
    city,
    setCity,
    step,
    citySuggestions,
    isSubmitting,
    error,
    closeAuthPage,
    handleSubmit,
    openLogin,
  } = useRegisterPage();

  return (
    <IonPage data-route="/register">
      <IonContent fullscreen>
        <div className={s.body}>
          <IconButton
            className={s.closeBtn}
            size="sm"
            label={i18n.actionClose}
            icon={<CloseIcon size={16} />}
            onClick={closeAuthPage}
          />
          <div className={s.logoContainer}>
            <LogoIcon width={104} height={104} />
          </div>
          <h1 className={s.title}>{i18n.authRegisterTitle}</h1>

          <form id="register-form" className={s.card} onSubmit={handleSubmit}>
            {step === 0 ? (
              <>
                <label className={s.field}>
                  <span>{i18n.authEmailLabel}</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={i18n.authEmailPlaceholder}
                  />
                </label>

                <label className={s.field}>
                  <span>{i18n.authPasswordLabel}</span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={i18n.authPasswordPlaceholder}
                  />
                </label>

                <label className={s.field}>
                  <span>{i18n.authRepeatPasswordLabel}</span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={repeatPassword}
                    onChange={(event) => setRepeatPassword(event.target.value)}
                    placeholder={i18n.authRepeatPasswordPlaceholder}
                  />
                </label>
              </>
            ) : (
              <>
                <label className={s.field}>
                  <span>Ваше имя</span>
                  <input
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Например, Амина"
                  />
                </label>
                <label className={s.field}>
                  <span>Ваш город</span>
                  <input
                    required
                    list="existing-cities"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="Начните вводить город"
                  />
                  <datalist id="existing-cities">
                    {citySuggestions.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                  <small className={s.fieldHint}>
                    Город можно указать на любом языке
                  </small>
                </label>
              </>
            )}

            {error && <div className={s.error}>{error}</div>}
          </form>

          <div className={s.switchRow}>
            <span>{i18n.authHasAccount}</span>
            <button type="button" className={s.linkBtn} onClick={openLogin}>
              {i18n.authGoLogin}
            </button>
          </div>

          <button
            className={s.primaryBtn}
            type="submit"
            form="register-form"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? i18n.authLoading
              : step === 0
                ? 'Далее'
                : i18n.authRegisterSubmit}
          </button>
        </div>
      </IonContent>
    </IonPage>
  );
};
