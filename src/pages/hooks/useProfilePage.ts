import { useIonRouter, useIonViewWillEnter } from "@ionic/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { RECENT_SEARCHES_KEY, SHOPPING_LIST_KEY } from "../../shared/constants/storage-keys";
import { APP_ROUTES } from "../../shared/constants/routes";
import { fetchAuthorProfile, type AuthorProfileResponse, upsertAuthorProfile } from "../../shared/hooks/api/authors";
import { getAuthoringErrorMessage, getGenericApiErrorMessage } from "../../shared/hooks/api/api-error-message";
import { useAuth } from "../../shared/hooks/use-auth";
import { useI18nLanguage } from "../../shared/hooks/use-i18n-language";
import { I18N_setLanguage, i18n } from "../../shared/i18n/i18n";
import { changeLanguageInStorage } from "../../shared/i18n/language";
import { Languages } from "../../shared/types";
import { useNotifications } from "../../shared/ui/notifications";

const PROFILE_SETTINGS_KEY = "dagestan_profile_settings";

export type ProfileStats = {
	recentSearchesCount: number;
	shoppingItemsCount: number;
};

export type ProfileSettings = {
	name: string;
	city: string;
	about: string;
	preferredLanguage: Languages;
	prefersVegetarian: boolean;
	prefersHalal: boolean;
};

export const getDefaultProfileSettings = (language: Languages): ProfileSettings => ({
	name: "",
	city: "",
	about: "",
	preferredLanguage: language,
	prefersVegetarian: false,
	prefersHalal: true,
});

export const useProfilePage = () => {
	const router = useIonRouter();
	const currentLanguage = useI18nLanguage();
	const { user, isGuest, logout } = useAuth();
	const { success, error } = useNotifications();
	const [settings, setSettings] = useState<ProfileSettings>(getDefaultProfileSettings(currentLanguage));
	const [stats, setStats] = useState<ProfileStats>({
		recentSearchesCount: 0,
		shoppingItemsCount: 0,
	});
	const [isSaving, setIsSaving] = useState(false);
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const [authorProfile, setAuthorProfile] = useState<AuthorProfileResponse | null>(null);
	const [authorDisplayName, setAuthorDisplayName] = useState("");
	const [authorBio, setAuthorBio] = useState("");
	const [isAuthorLoading, setIsAuthorLoading] = useState(false);
	const [isAuthorSaving, setIsAuthorSaving] = useState(false);

	const loadSettings = useCallback(() => {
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
				...getDefaultProfileSettings(currentLanguage),
				...parsed,
				preferredLanguage: currentLanguage,
			});
		} catch {
			setSettings(getDefaultProfileSettings(currentLanguage));
		}
	}, [currentLanguage]);

	const loadStats = useCallback(() => {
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

		setStats({
			recentSearchesCount,
			shoppingItemsCount,
		});
	}, []);

	const loadAuthorProfile = useCallback(async () => {
		if (isGuest) {
			setAuthorProfile(null);
			setAuthorDisplayName("");
			setAuthorBio("");
			return;
		}

		setIsAuthorLoading(true);

		try {
			const profile = await fetchAuthorProfile();
			setAuthorProfile(profile);
			setAuthorDisplayName((currentValue) => profile?.displayName ?? currentValue);
			setAuthorBio(profile?.bio ?? "");
		} catch (loadError) {
			error(getAuthoringErrorMessage(loadError, i18n.profileAuthorLoadError));
		} finally {
			setIsAuthorLoading(false);
		}
	}, [error, isGuest]);

	useEffect(() => {
		loadSettings();
	}, [loadSettings]);

	useEffect(() => {
		loadStats();
	}, [loadStats]);

	useEffect(() => {
		void loadAuthorProfile();
	}, [loadAuthorProfile, user?.id]);

	useEffect(() => {
		if (!authorProfile && !authorDisplayName.trim() && settings.name.trim()) {
			setAuthorDisplayName(settings.name.trim());
		}
	}, [authorDisplayName, authorProfile, settings.name]);

	useIonViewWillEnter(() => {
		loadSettings();
		loadStats();
		void loadAuthorProfile();
	});

	const displayedName = settings.name || user?.email || i18n.profileDefaultName;
	const initials = useMemo(
		() =>
			displayedName
				.split(" ")
				.filter(Boolean)
				.slice(0, 2)
				.map((item) => item[0]?.toUpperCase())
				.join("") || "DK",
		[displayedName],
	);

	const updateField = useCallback(<K extends keyof ProfileSettings>(key: K, value: ProfileSettings[K]) => {
		setSettings((prev) => ({
			...prev,
			[key]: value,
		}));
	}, []);

	const handleLogout = useCallback(async () => {
		setIsLoggingOut(true);

		try {
			await logout();
		} finally {
			setIsLoggingOut(false);
		}
	}, [logout]);

	const handleSave = useCallback(async () => {
		setIsSaving(true);

		try {
			localStorage.setItem(PROFILE_SETTINGS_KEY, JSON.stringify(settings));
			await changeLanguageInStorage(settings.preferredLanguage);
			I18N_setLanguage(settings.preferredLanguage);
			success(i18n.profileSaved);
		} catch (saveError) {
			error(getGenericApiErrorMessage(saveError, i18n.profileSaveError));
		} finally {
			setIsSaving(false);
		}
	}, [error, settings, success]);

	const handleReset = useCallback(() => {
		const resetValue = getDefaultProfileSettings(currentLanguage);
		setSettings(resetValue);
		localStorage.setItem(PROFILE_SETTINGS_KEY, JSON.stringify(resetValue));
	}, [currentLanguage]);

	const handleAuthorDisplayNameChange = useCallback((value: string) => {
		setAuthorDisplayName(value);
	}, []);

	const handleAuthorBioChange = useCallback((value: string) => {
		setAuthorBio(value);
	}, []);

	const handleSaveAuthorProfile = useCallback(async () => {
		if (!authorDisplayName.trim()) {
			error(i18n.profileAuthorNameRequired);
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
			success(i18n.profileAuthorSaved);
		} catch (saveError) {
			error(getAuthoringErrorMessage(saveError, i18n.profileAuthorSaveError));
		} finally {
			setIsAuthorSaving(false);
		}
	}, [authorBio, authorDisplayName, error, success]);

	const handleClose = useCallback(() => {
		if (router.canGoBack()) {
			router.goBack();
			return;
		}

		router.push(APP_ROUTES.home, "back", "replace");
	}, [router]);

	const openLogin = useCallback(() => {
		router.push(APP_ROUTES.login, "forward", "replace");
	}, [router]);

	const openRegister = useCallback(() => {
		router.push(APP_ROUTES.register, "forward", "replace");
	}, [router]);

	const openAuthorStudio = useCallback(() => {
		router.push(APP_ROUTES.authorStudio, "forward");
	}, [router]);

	const openModeration = useCallback(() => {
		router.push(APP_ROUTES.moderation, "forward");
	}, [router]);

	return {
		user,
		isGuest,
		settings,
		stats,
		isSaving,
		isLoggingOut,
		authorProfile,
		authorDisplayName,
		authorBio,
		isAuthorLoading,
		isAuthorSaving,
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
	};
};
