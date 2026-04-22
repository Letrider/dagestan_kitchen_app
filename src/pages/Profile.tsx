import { IonContent, IonPage } from "@ionic/react";
import { Header } from "../components/main";
import { flagMap, i18n, LanguageNameMap } from "../shared/i18n/i18n";
import { Languages } from "../shared/types";
import { useProfilePage } from "./hooks/useProfilePage";
import s from "./Profile.module.scss";

export const Profile = () => {
	const {
		user,
		isGuest,
		settings,
		stats,
		isSaving,
		savedMessageVisible,
		isLoggingOut,
		authorProfile,
		authorDisplayName,
		authorBio,
		isAuthorLoading,
		isAuthorSaving,
		authorSavedMessageVisible,
		displayedName,
		initials,
		updateField,
		handleLogout,
		handleSave,
		handleReset,
		handleAuthorDisplayNameChange,
		handleAuthorBioChange,
		handleSaveAuthorProfile,
		handleClose,
		openLogin,
		openRegister,
		openAuthorStudio,
		openModeration,
	} = useProfilePage();

	return (
		<IonPage data-route="/profile">
			<Header currentState="dish" title={i18n.routeUser} onExit={handleClose} />
			<IonContent fullscreen scrollY>
				<div className={s["body"]}>
					<section className={s["hero"]}>
						<div className={s["avatar"]}>{initials}</div>
						<div className={s["heroText"]}>
							<h1>{displayedName}</h1>
							<p>{settings.city || i18n.profileDefaultCity}</p>
						</div>
					</section>

					<section className={s["card"]}>
						{isGuest ? (
							<>
								<h2>{i18n.authProfileGuestTitle}</h2>
								<p className={s["authText"]}>{i18n.authProfileGuestSubtitle}</p>
								<div className={s["authActions"]}>
									<button type="button" className={s["secondaryBtn"]} onClick={openLogin}>
										{i18n.authLoginSubmit}
									</button>
									<button type="button" className={s["primaryBtn"]} onClick={openRegister}>
										{i18n.authRegisterSubmit}
									</button>
								</div>
							</>
						) : (
							<>
								<h2>{i18n.authProfileAccountTitle}</h2>
								<p className={s["authText"]}>{user?.email ?? "—"}</p>
								<button
									type="button"
									className={s["secondaryBtn"]}
									onClick={handleLogout}
									disabled={isLoggingOut}
								>
									{isLoggingOut ? i18n.authLoading : i18n.authLogout}
								</button>
							</>
						)}
					</section>

					{!isGuest && (
						<section className={s["card"]}>
							<div className={s["authorHeader"]}>
								<div>
									<h2>{i18n.profileAuthorTitle}</h2>
									<p className={s["authorText"]}>{i18n.profileAuthorSubtitle}</p>
								</div>
								{user?.canModerate && (
									<span className={s["authorBadge"]}>{i18n.profileAuthorModerator}</span>
								)}
							</div>

							<label className={s["field"]}>
								<span>{i18n.profileAuthorNameLabel}</span>
								<input
									value={authorDisplayName}
									onChange={(event) => handleAuthorDisplayNameChange(event.target.value)}
									placeholder={i18n.profileAuthorNamePlaceholder}
								/>
							</label>

							<label className={s["field"]}>
								<span>{i18n.profileAuthorBioLabel}</span>
								<textarea
									value={authorBio}
									onChange={(event) => handleAuthorBioChange(event.target.value)}
									placeholder={i18n.profileAuthorBioPlaceholder}
									rows={3}
								/>
							</label>

							<div className={s["authorMeta"]}>
								<div className={s["statCard"]}>
									<div className={s["statValue"]}>{authorProfile?.drafts?.length ?? 0}</div>
									<div className={s["statLabel"]}>{i18n.profileAuthorDrafts}</div>
								</div>
							</div>

							<button
								type="button"
								className={s["primaryBtn"]}
								onClick={handleSaveAuthorProfile}
								disabled={isAuthorSaving || isAuthorLoading || !authorDisplayName.trim()}
							>
								{isAuthorSaving
									? i18n.profileAuthorSaving
									: authorProfile
										? i18n.profileAuthorUpdate
										: i18n.profileAuthorCreate}
							</button>
							{authorProfile && (
								<button
									type="button"
									className={s["secondaryBtn"]}
									onClick={openAuthorStudio}
								>
									{i18n.profileAuthorOpenCabinet}
								</button>
							)}
							{user?.canModerate && (
								<button
									type="button"
									className={s["secondaryBtn"]}
									onClick={openModeration}
								>
									{i18n.profileAuthorOpenModeration}
								</button>
							)}

							{authorSavedMessageVisible && (
								<div className={s["savedMessage"]}>{i18n.profileAuthorSaved}</div>
							)}
						</section>
					)}

					<section className={s["stats"]}>
						<div className={s["statCard"]}>
							<div className={s["statValue"]}>{stats.recentSearchesCount}</div>
							<div className={s["statLabel"]}>{i18n.profileRecentSearches}</div>
						</div>
						<div className={s["statCard"]}>
							<div className={s["statValue"]}>{stats.shoppingItemsCount}</div>
							<div className={s["statLabel"]}>{i18n.profileShoppingItems}</div>
						</div>
					</section>

					<section className={s["card"]}>
						<h2>{i18n.profilePersonal}</h2>

						<label className={s["field"]}>
							<span>{i18n.profileNameLabel}</span>
							<input
								value={settings.name}
								onChange={(event) => updateField("name", event.target.value)}
								placeholder={i18n.profileNamePlaceholder}
							/>
						</label>

						<label className={s["field"]}>
							<span>{i18n.profileCityLabel}</span>
							<input
								value={settings.city}
								onChange={(event) => updateField("city", event.target.value)}
								placeholder={i18n.profileCityPlaceholder}
							/>
						</label>

						<label className={s["field"]}>
							<span>{i18n.profileAboutLabel}</span>
							<textarea
								value={settings.about}
								onChange={(event) => updateField("about", event.target.value)}
								placeholder={i18n.profileAboutPlaceholder}
								rows={3}
							/>
						</label>
					</section>

					<section className={s["card"]}>
						<h2>{i18n.profilePreferences}</h2>

						<div className={s["languages"]}>
							{Object.values(Languages).map((lang) => (
								<button
									key={lang}
									type="button"
									className={`${s["languageBtn"]} ${settings.preferredLanguage === lang ? s["languageBtnActive"] : ""}`}
									onClick={() => updateField("preferredLanguage", lang)}
								>
									<span>{flagMap[lang]}</span>
									<span>{LanguageNameMap[lang]()}</span>
								</button>
							))}
						</div>
					</section>

					<div className={s["actions"]}>
						<button type="button" className={s["secondaryBtn"]} onClick={handleReset}>
							{i18n.profileReset}
						</button>
						<button type="button" className={s["primaryBtn"]} onClick={handleSave} disabled={isSaving}>
							{isSaving ? i18n.profileSaving : i18n.profileSave}
						</button>
					</div>

					{savedMessageVisible && <div className={s["savedMessage"]}>{i18n.profileSaved}</div>}
				</div>
			</IonContent>
		</IonPage>
	);
};
