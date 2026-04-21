import { IonContent, IonPage, useIonRouter } from "@ionic/react";
import { useEffect, useMemo, useState } from "react";
import { Header } from "../components/main";
import { RECENT_SEARCHES_KEY, SHOPPING_LIST_KEY } from "../shared/constants/storage-keys";
import { fetchAuthorProfile, type AuthorProfileResponse, upsertAuthorProfile } from "../shared/hooks/api/authors";
import { useAuth } from "../shared/hooks/use-auth";
import { useI18nLanguage } from "../shared/hooks/use-i18n-language";
import { useNavigateDish } from "../shared/hooks/use-navigate-dish";
import { flagMap, i18n, I18N_setLanguage, LanguageNameMap } from "../shared/i18n/i18n";
import { changeLanguageInStorage } from "../shared/i18n/language";
import { Languages } from "../shared/types";
import s from "./Profile.module.scss";

const PROFILE_SETTINGS_KEY = "dagestan_profile_settings";

type ProfileSettings = {
	name: string;
	city: string;
	about: string;
	preferredLanguage: Languages;
	prefersVegetarian: boolean;
	prefersHalal: boolean;
};

const defaultSettings = (language: Languages): ProfileSettings => ({
	name: "",
	city: "",
	about: "",
	preferredLanguage: language,
	prefersVegetarian: false,
	prefersHalal: true,
});

export const Profile = () => {
	const router = useIonRouter();
	const currentLanguage = useI18nLanguage();
	const { user, isGuest, logout } = useAuth();
	const [settings, setSettings] = useState<ProfileSettings>(defaultSettings(currentLanguage));
	const [isSaving, setIsSaving] = useState(false);
	const [savedMessageVisible, setSavedMessageVisible] = useState(false);
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const [authorProfile, setAuthorProfile] = useState<AuthorProfileResponse | null>(null);
	const [authorDisplayName, setAuthorDisplayName] = useState("");
	const [authorBio, setAuthorBio] = useState("");
	const [isAuthorLoading, setIsAuthorLoading] = useState(false);
	const [isAuthorSaving, setIsAuthorSaving] = useState(false);
	const [authorSavedMessageVisible, setAuthorSavedMessageVisible] = useState(false);
	const { goBack } = useNavigateDish();

	useEffect(() => {
		if (isGuest) {
			setAuthorProfile(null);
			setAuthorDisplayName("");
			setAuthorBio("");
			return;
		}

		let isMounted = true;
		setIsAuthorLoading(true);

		void fetchAuthorProfile()
			.then((profile) => {
				if (!isMounted) {
					return;
				}

				setAuthorProfile(profile);
				setAuthorDisplayName(profile?.displayName ?? settings.name ?? "");
				setAuthorBio(profile?.bio ?? "");
			})
			.finally(() => {
				if (isMounted) {
					setIsAuthorLoading(false);
				}
			});

		return () => {
			isMounted = false;
		};
	}, [isGuest, user?.id]);

	useEffect(() => {
		const raw = localStorage.getItem(PROFILE_SETTINGS_KEY);

		if (!raw) {
			setSettings((prev) => ({
				...prev,
				preferredLanguage: currentLanguage,
			}));
			return;
		}

		try {
			const parsed = JSON.parse(raw) as Partial<ProfileSettings>;
			setSettings({
				...defaultSettings(currentLanguage),
				...parsed,
				preferredLanguage: currentLanguage,
			});
		} catch {
			setSettings(defaultSettings(currentLanguage));
		}
	}, [currentLanguage]);

	const stats = useMemo(() => {
		let recentSearchesCount = 0;
		let shoppingItemsCount = 0;

		try {
			const recentRaw = localStorage.getItem(RECENT_SEARCHES_KEY);
			recentSearchesCount = recentRaw ? (JSON.parse(recentRaw) as unknown[]).length : 0;
		} catch {
			recentSearchesCount = 0;
		}

		try {
			const shoppingRaw = localStorage.getItem(SHOPPING_LIST_KEY);
			shoppingItemsCount = shoppingRaw ? (JSON.parse(shoppingRaw) as unknown[]).length : 0;
		} catch {
			shoppingItemsCount = 0;
		}

		return {
			recentSearchesCount,
			shoppingItemsCount,
		};
	}, []);

	const displayedName = settings.name || user?.email || i18n.profileDefaultName;

	const initials = displayedName
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((item) => item[0]?.toUpperCase())
		.join("") || "DK";

	const handleLogout = async () => {
		setIsLoggingOut(true);

		try {
			await logout();
		} finally {
			setIsLoggingOut(false);
		}
	};

	const updateField = <K extends keyof ProfileSettings>(key: K, value: ProfileSettings[K]) => {
		setSettings((prev) => ({
			...prev,
			[key]: value,
		}));
		setSavedMessageVisible(false);
	};

	const handleSave = async () => {
		setIsSaving(true);

		try {
			localStorage.setItem(PROFILE_SETTINGS_KEY, JSON.stringify(settings));
			await changeLanguageInStorage(settings.preferredLanguage);
			I18N_setLanguage(settings.preferredLanguage);
			setSavedMessageVisible(true);
		} finally {
			setIsSaving(false);
		}
	};

	const handleReset = () => {
		const resetValue = defaultSettings(currentLanguage);
		setSettings(resetValue);
		localStorage.setItem(PROFILE_SETTINGS_KEY, JSON.stringify(resetValue));
		setSavedMessageVisible(false);
	};

	const handleSaveAuthorProfile = async () => {
		if (!authorDisplayName.trim()) {
			return;
		}

		setIsAuthorSaving(true);

		try {
			const savedProfile = await upsertAuthorProfile({
				displayName: authorDisplayName.trim(),
				bio: authorBio.trim(),
			});
			setAuthorProfile({ ...savedProfile, drafts: savedProfile.drafts ?? [] });
			setAuthorDisplayName(savedProfile.displayName);
			setAuthorBio(savedProfile.bio ?? "");
			setAuthorSavedMessageVisible(true);
		} finally {
			setIsAuthorSaving(false);
		}
	};

	return (
		<IonPage data-route="/profile">
			<Header currentState="dish" title={i18n.routeUser} onExit={goBack} />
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
									<button type="button" className={s["secondaryBtn"]} onClick={() => router.push('/login', 'forward', 'replace')}>
										{i18n.authLoginSubmit}
									</button>
									<button type="button" className={s["primaryBtn"]} onClick={() => router.push('/register', 'forward', 'replace')}>
										{i18n.authRegisterSubmit}
									</button>
								</div>
							</>
						) : (
							<>
								<h2>{i18n.authProfileAccountTitle}</h2>
								<p className={s["authText"]}>{user?.email ?? '—'}</p>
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
									onChange={(event) => {
										setAuthorDisplayName(event.target.value);
										setAuthorSavedMessageVisible(false);
									}}
									placeholder={i18n.profileAuthorNamePlaceholder}
								/>
							</label>

							<label className={s["field"]}>
								<span>{i18n.profileAuthorBioLabel}</span>
								<textarea
									value={authorBio}
									onChange={(event) => {
										setAuthorBio(event.target.value);
										setAuthorSavedMessageVisible(false);
									}}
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
									onClick={() => router.push("/author", "forward")}
								>
									{i18n.profileAuthorOpenCabinet}
								</button>
							)}
							{user?.canModerate && (
								<button
									type="button"
									className={s["secondaryBtn"]}
									onClick={() => router.push("/moderation", "forward")}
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
