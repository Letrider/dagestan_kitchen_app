import { Capacitor, registerPlugin } from "@capacitor/core";

type UpsertYandexInlineBannerOptions = {
	slotId: string;
	adUnitId: string;
	x: number;
	y: number;
	width: number;
	maxHeight: number;
	hidden?: boolean;
};

type InlineBannerEventPayload = {
	slotId: string;
	errorMessage?: string;
};

type YandexInlineBannerAdsPlugin = {
	isAvailable: () => Promise<{ available: boolean; sdkIntegrated?: boolean }>;
	upsertInlineBanner: (options: UpsertYandexInlineBannerOptions) => Promise<{ mounted: boolean }>;
	removeInlineBanner: (options: { slotId: string }) => Promise<{ removed: boolean }>;
	addListener?: (
		eventName: "inlineBannerDidLoad" | "inlineBannerDidFailLoading" | "inlineBannerDidTrackImpression",
		listenerFunc: (payload: InlineBannerEventPayload) => void,
	) => Promise<{ remove: () => Promise<void> }>;
};

const NativeYandexInlineBannerAds = registerPlugin<YandexInlineBannerAdsPlugin>("YandexAppOpenAds");

const isNativeIos = () => Capacitor.getPlatform() === "ios";

export const YandexInlineBannerAds = {
	isSupported: async () => {
		if (!isNativeIos()) {
			return false;
		}

		try {
			const result = await NativeYandexInlineBannerAds.isAvailable();
			return result.available;
		} catch (error) {
			console.warn("[YandexInlineBannerAds] Availability check failed", error);
			return false;
		}
	},

	upsert: async (options: UpsertYandexInlineBannerOptions) => {
		if (!isNativeIos()) {
			return false;
		}

		try {
			const result = await NativeYandexInlineBannerAds.upsertInlineBanner(options);
			return result.mounted;
		} catch (error) {
			console.warn("[YandexInlineBannerAds] Upsert failed", error);
			return false;
		}
	},

	remove: async (slotId: string) => {
		if (!isNativeIos()) {
			return false;
		}

		try {
			const result = await NativeYandexInlineBannerAds.removeInlineBanner({ slotId });
			return result.removed;
		} catch (error) {
			console.warn("[YandexInlineBannerAds] Remove failed", error);
			return false;
		}
	},

	addListener: NativeYandexInlineBannerAds.addListener?.bind(NativeYandexInlineBannerAds),
};
