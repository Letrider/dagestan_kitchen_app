import { IonContent, IonPage } from "@ionic/react";
import { useEffect, useMemo, useState } from "react";
import { Header } from "../components/main";
import { RECENT_SEARCHES_KEY, SHOPPING_LIST_KEY } from "../shared/constants/storage-keys";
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
	const currentLanguage = (i18n.getLanguage() as Languages) || Languages.en;
	const [settings, setSettings] = useState<ProfileSettings>(defaultSettings(currentLanguage));
	const [isSaving, setIsSaving] = useState(false);
	const [savedMessageVisible, setSavedMessageVisible] = useState(false);
	const { goBack } = useNavigateDish();

	useEffect(() => {
		const raw = localStorage.getItem(PROFILE_SETTINGS_KEY);

		if (!raw) {
			return;
		}

		try {
			const parsed = JSON.parse(raw) as Partial<ProfileSettings>;
			setSettings({
				...defaultSettings(currentLanguage),
				...parsed,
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

	const initials = settings.name
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((item) => item[0]?.toUpperCase())
		.join("") || "DK";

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

	return (
		<IonPage data-route="/profile">
			<Header currentState="dish" title={i18n.routeUser} onExit={goBack} />
			<IonContent fullscreen scrollY>
				<div className={s["body"]}>
					<section className={s["hero"]}>
						<div className={s["avatar"]}>{initials}</div>
						<div className={s["heroText"]}>
							<h1>{settings.name || i18n.profileDefaultName}</h1>
							<p>{settings.city || i18n.profileDefaultCity}</p>
						</div>
					</section>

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

						<label className={s["toggleRow"]}>
							<input
								type="checkbox"
								checked={settings.prefersVegetarian}
								onChange={(event) => updateField("prefersVegetarian", event.target.checked)}
							/>
							<span>{i18n.profilePrefVegetarian}</span>
						</label>

						<label className={s["toggleRow"]}>
							<input
								type="checkbox"
								checked={settings.prefersHalal}
								onChange={(event) => updateField("prefersHalal", event.target.checked)}
							/>
							<span>{i18n.profilePrefHalal}</span>
						</label>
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
