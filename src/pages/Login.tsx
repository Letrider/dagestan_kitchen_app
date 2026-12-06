import { IonContent, IonPage } from '@ionic/react';
import { LogoIcon } from '../components/icons/LogoIcon/LogoIcon';
import { i18n } from '../shared/i18n/i18n';
import { IconButton } from '@/shared/ui/IconButton';
import { CloseIcon } from '@/shared/ui/icons';
import { useLoginPage } from './hooks/useLoginPage';
import s from './Auth.module.scss';

export const Login = () => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    isSubmitting,
    error,
    closeAuthPage,
    handleSubmit,
    openRegister,
  } = useLoginPage();

  return (
    <IonPage data-route="/login">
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
          <h1 className={s.title}>{i18n.authLoginTitle}</h1>

          <form id="login-form" className={s.card} onSubmit={handleSubmit}>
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

            {error && <div className={s.error}>{error}</div>}
          </form>

          <div className={s.switchRow}>
            <span>{i18n.authNoAccount}</span>
            <button type="button" className={s.linkBtn} onClick={openRegister}>
              {i18n.authGoRegister}
            </button>
          </div>

          <button
            className={s.primaryBtn}
            type="submit"
            form="login-form"
            disabled={isSubmitting}
          >
            {isSubmitting ? i18n.authLoading : i18n.authLoginSubmit}
          </button>
        </div>
      </IonContent>
    </IonPage>
  );
};
