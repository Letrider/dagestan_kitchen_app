import { Capacitor, registerPlugin } from "@capacitor/core";

type ConfigureYandexAppOpenAdsOptions = {
	appOpenAdUnitId: string;
	enableLogging?: boolean;
};

type YandexAppOpenAdsPlugin = {
	isAvailable: () => Promise<{ available: boolean; sdkIntegrated?: boolean }>;
	configure: (options: ConfigureYandexAppOpenAdsOptions) => Promise<{ configured: boolean }>;
	preloadAppOpenAd: () => Promise<{ loaded: boolean }>;
	showAppOpenAdIfAvailable: () => Promise<{ shown: boolean }>;
	addListener?: (
		eventName: "appOpenAdClick" | "appOpenAdImpression",
		listenerFunc: () => void,
	) => Promise<{ remove: () => Promise<void> }>;
};

const NativeYandexAppOpenAds = registerPlugin<YandexAppOpenAdsPlugin>("YandexAppOpenAds");

const isNativeIos = () => Capacitor.getPlatform() === "ios";

export const YandexAppOpenAds = {
	isSupported: async () => {
		if (!isNativeIos()) {
			return false;
		}

		try {
			const result = await NativeYandexAppOpenAds.isAvailable();
			return result.available;
		} catch (error) {
			console.warn("[YandexAppOpenAds] Availability check failed", error);
			return false;
		}
	},

	configure: async (options: ConfigureYandexAppOpenAdsOptions) => {
		if (!isNativeIos()) {
			return false;
		}

		try {
			const result = await NativeYandexAppOpenAds.configure(options);
			return result.configured;
		} catch (error) {
			console.warn("[YandexAppOpenAds] Configure failed", error);
			return false;
		}
	},

	preload: async () => {
		if (!isNativeIos()) {
			return false;
		}

		try {
			const result = await NativeYandexAppOpenAds.preloadAppOpenAd();
			return result.loaded;
		} catch (error) {
			console.warn("[YandexAppOpenAds] Preload failed", error);
			return false;
		}
	},

	showIfAvailable: async () => {
		if (!isNativeIos()) {
			return false;
		}

		try {
			const result = await NativeYandexAppOpenAds.showAppOpenAdIfAvailable();
			return result.shown;
		} catch (error) {
			console.warn("[YandexAppOpenAds] Show failed", error);
			return false;
		}
	},

	addListener: NativeYandexAppOpenAds.addListener?.bind(NativeYandexAppOpenAds),
};
