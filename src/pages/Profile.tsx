import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { useState } from 'react';
import { Header } from '../components/main';
import { AppButton } from '../components/UI/AppButton';
import { APP_ROUTES } from '../shared/constants/routes';
import { getAuthoringErrorMessage } from '../shared/hooks/api/api-error-message';
import { fetchAuthorProfile } from '../shared/hooks/api/authors';
import { i18n } from '../shared/i18n/i18n';
import { Languages } from '../shared/types';
import { useNotifications } from '../shared/ui/notifications';
import { useProfilePage } from './hooks/useProfilePage';
import s from './Profile.module.scss';

export const Profile = () => {
  const router = useIonRouter();
  const { error: showError } = useNotifications();
  const [openingAuthor, setOpeningAuthor] = useState(false);
  const {
    user,
    isGuest,
    settings,
    stats,
    isLoggingOut,
    displayedName,
    initials,
    applyLanguage,
    handleLogout,
    handleClose,
    openLogin,
    openRegister,
  } = useProfilePage();
  const [pendingLanguage, setPendingLanguage] = useState<Languages | null>(
    null,
  );
  const languageNames: Record<Languages, string> = {
    [Languages.ru]: 'Русский',
    [Languages.en]: 'English',
    [Languages.fr]: 'Français',
  };
  const roleBadges = isGuest
    ? []
    : [
        ...(['author', 'moderator', 'admin'].includes(user?.role ?? '')
          ? [{ key: 'author', label: i18n.profileRoleAuthor, icon: '✦' }]
          : []),
        ...(user?.role === 'moderator' || user?.role === 'admin'
          ? [
              {
                key: 'moderator',
                label: i18n.profileAuthorModerator,
                icon: '✓',
              },
            ]
          : []),
        ...(user?.role === 'admin'
          ? [{ key: 'admin', label: i18n.profileRoleAdmin, icon: '◆' }]
          : []),
      ];

  const openAuthor = async () => {
    if (openingAuthor) return;
    setOpeningAuthor(true);
    try {
      const profile = await fetchAuthorProfile();
      router.push(
        profile ? APP_ROUTES.authorStudio : APP_ROUTES.authorRegistration,
        'forward',
      );
    } catch (error) {
      showError(getAuthoringErrorMessage(error, i18n.authorStudioLoadError));
    } finally {
      setOpeningAuthor(false);
    }
  };

  return (
    <IonPage data-route="/profile">
      <Header currentState="dish" title={i18n.routeUser} onExit={handleClose} />
      <IonContent fullscreen scrollY>
        <div className={s.body}>
          <section className={s.hero}>
            <div className={s.avatar}>{initials}</div>
            <div className={s.heroText}>
              <h1>{displayedName}</h1>
              <p>{settings.city || user?.city || i18n.profileDefaultCity}</p>
              {roleBadges.length > 0 && (
                <div className={s.roleBadges} aria-label="Роли пользователя">
                  {roleBadges.map((badge) => (
                    <span
                      key={badge.key}
                      className={`${s.roleBadge} ${s[`roleBadge${badge.key.charAt(0).toUpperCase()}${badge.key.slice(1)}`]}`}
                    >
                      <span aria-hidden="true">{badge.icon}</span>
                      {badge.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {isGuest ? (
            <section className={`${s.card} ${s.guestCard}`}>
              <div className={s.guestActions}>
                <AppButton variant="secondary" fullWidth onClick={openLogin}>
                  {i18n.authLoginSubmit}
                </AppButton>
                <AppButton fullWidth onClick={openRegister}>
                  {i18n.authRegisterSubmit}
                </AppButton>
              </div>
            </section>
          ) : (
            <>
              <AppButton
                fullWidth
                onClick={() => void openAuthor()}
                disabled={openingAuthor}
              >
                {openingAuthor ? i18n.authLoading : i18n.authorStudioTitle}
              </AppButton>
              <section className={s.section}>
                <div className={s.sectionHead}>
                  <h2 className={s.sectionTitle}>{i18n.profilePersonal}</h2>
                  <button
                    type="button"
                    className={s.editBtn}
                    onClick={() =>
                      router.push(APP_ROUTES.personalDetails, 'forward')
                    }
                  >
                    Редактировать
                  </button>
                </div>
                <div className={s.card}>
                  <div className={s.details}>
                    <div>
                      <span>{i18n.profileNameLabel}</span>
                      <strong>{settings.name || user?.name || '—'}</strong>
                    </div>
                    <div>
                      <span>{i18n.profileCityLabel}</span>
                      <strong>{settings.city || user?.city || '—'}</strong>
                    </div>
                  </div>
                </div>
              </section>

              <section className={s.section}>
                <div className={s.sectionHead}>
                  <h2 className={s.sectionTitle}>Активность</h2>
                  <p className={s.sectionHint}>Ваши сохранённые действия</p>
                </div>
                <div className={s.stats}>
                  <div className={s.statCard}>
                    <div className={s.statValue}>
                      {stats.recentSearchesCount}
                    </div>
                    <div className={s.statLabel}>
                      {i18n.profileRecentSearches}
                    </div>
                  </div>
                  <div className={s.statCard}>
                    <div className={s.statValue}>
                      {stats.shoppingItemsCount}
                    </div>
                    <div className={s.statLabel}>
                      {i18n.profileShoppingItems}
                    </div>
                  </div>
                </div>
              </section>

              <section className={s.section}>
                <div className={s.sectionHead}>
                  <h2 className={s.sectionTitle}>{i18n.changeLanguage}</h2>
                  <p className={s.sectionHint}>Язык интерфейса</p>
                </div>
                <div className={s.card}>
                  <div className={s.languages}>
                    {Object.values(Languages).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        className={`${s.languageBtn} ${settings.preferredLanguage === lang ? s.languageBtnActive : ''}`}
                        onClick={() =>
                          lang !== settings.preferredLanguage &&
                          setPendingLanguage(lang)
                        }
                      >
                        {languageNames[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <div className={s.logoutRow}>
                <AppButton
                  variant="danger"
                  size="sm"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? i18n.authLoading : i18n.authLogout}
                </AppButton>
              </div>
            </>
          )}
          {pendingLanguage && (
            <div className={s.modalOverlay} role="presentation">
              <section
                className={s.languageModal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="language-confirm-title"
              >
                <h2 id="language-confirm-title">Изменить язык?</h2>
                <p>
                  Интерфейс будет переведён на {languageNames[pendingLanguage]}.
                </p>
                <div>
                  <AppButton
                    variant="secondary"
                    onClick={() => setPendingLanguage(null)}
                  >
                    Отмена
                  </AppButton>
                  <AppButton
                    onClick={() => {
                      void applyLanguage(pendingLanguage);
                      setPendingLanguage(null);
                    }}
                  >
                    Изменить
                  </AppButton>
                </div>
              </section>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};
