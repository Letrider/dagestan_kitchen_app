import { useEffect, useState } from "react";
import { buildApiUrl } from "../../../shared/hooks/api/api-url";
import { buildAuthHeaders, getOrCreateAccessToken, getStoredAccessToken } from "../../../shared/hooks/api/auth-token";
import { useAuth } from "../../../shared/hooks/use-auth";
import { ReactionSummary, ReactionType } from "../../../shared/types";

const FAVORITES_STORAGE_KEY = "dagestan_favorite_dishes";
const REACTIONS_STORAGE_KEY = "dagestan_dish_reactions";

type BackendFavorite = {
	dishId: string;
};

type BackendReaction = {
	dishId: string;
	rating: ReactionType;
};

const toReactionSummary = (value: unknown): ReactionSummary => {
	if (!value || typeof value !== "object") {
		return {};
	}

	return value as ReactionSummary;
};

export const useDishEngagement = (dishIds: string[] = []) => {
	const { isGuest, isLoading: isAuthLoading, user } = useAuth();
	const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
	const [reactions, setReactions] = useState<Record<string, ReactionType>>({});
	const [summary, setSummary] = useState<ReactionSummary>({});
	const shouldSyncProfile = Boolean(user && !isGuest);

	useEffect(() => {
		try {
			const rawFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
			const rawReactions = localStorage.getItem(REACTIONS_STORAGE_KEY);

			if (rawFavorites) {
				const favoriteDishIds = JSON.parse(rawFavorites) as string[];
				setFavoriteIds(new Set(favoriteDishIds));
			}

			if (rawReactions) {
				const reactionMap = JSON.parse(rawReactions) as Record<string, ReactionType>;
				setReactions(reactionMap);
			}
		} catch {
			setFavoriteIds(new Set());
			setReactions({});
		}
	}, []);

	useEffect(() => {
		localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(favoriteIds)));
	}, [favoriteIds]);

	useEffect(() => {
		localStorage.setItem(REACTIONS_STORAGE_KEY, JSON.stringify(reactions));
	}, [reactions]);

	useEffect(() => {
		const loadRemoteState = async () => {
			if (isAuthLoading || !shouldSyncProfile) {
				return;
			}

			try {
				const token = getStoredAccessToken();

				if (!token) {
					return;
				}

				const [favoriteRes, reactionRes] = await Promise.all([
					fetch(buildApiUrl("/api/favorites"), {
						headers: buildAuthHeaders(token),
					}),
					fetch(buildApiUrl("/api/reactions"), {
						headers: buildAuthHeaders(token),
					}),
				]);

				if (!favoriteRes.ok || !reactionRes.ok) {
					return;
				}

				const [favoriteData, reactionData] = await Promise.all([
					favoriteRes.json() as Promise<BackendFavorite[]>,
					reactionRes.json() as Promise<BackendReaction[]>,
				]);

				if (Array.isArray(favoriteData)) {
					setFavoriteIds(new Set(favoriteData.map((item) => item.dishId)));
				}

				if (Array.isArray(reactionData)) {
					const reactionMap = reactionData.reduce<Record<string, ReactionType>>((acc, current) => {
						acc[current.dishId] = current.rating;
						return acc;
					}, {});
					setReactions(reactionMap);
				}
			} catch {
				// fallback to local state only
			}
		};

		void loadRemoteState();
	}, [isAuthLoading, shouldSyncProfile, user?.id]);

	useEffect(() => {
		const loadSummary = async () => {
			if (!dishIds.length) {
				setSummary({});
				return;
			}

			try {
				const response = await fetch(buildApiUrl(`/api/reactions/summary?dishIds=${dishIds.join(",")}`));

				if (!response.ok) {
					return;
				}

				const data = toReactionSummary(await response.json());
				setSummary(data);
			} catch {
				const localSummary = dishIds.reduce<ReactionSummary>((acc, dishId) => {
					const ownReaction = reactions[dishId];
					const distribution = {
						"1": ownReaction === 1 ? 1 : 0,
						"2": ownReaction === 2 ? 1 : 0,
						"3": ownReaction === 3 ? 1 : 0,
						"4": ownReaction === 4 ? 1 : 0,
						"5": ownReaction === 5 ? 1 : 0,
					};

					const votes = ownReaction ? 1 : 0;
					const average = ownReaction ?? 0;

					acc[dishId] = {
						average,
						votes,
						distribution,
					};
					return acc;
				}, {});

				setSummary(localSummary);
			}
		};

		void loadSummary();
	}, [dishIds, reactions]);

	const toggleFavorite = async (dishId: string) => {
		setFavoriteIds((prev) => {
			const next = new Set(prev);
			if (next.has(dishId)) {
				next.delete(dishId);
			} else {
				next.add(dishId);
			}
			return next;
		});

		if (!shouldSyncProfile) {
			return;
		}

		try {
			const token = getStoredAccessToken();

			if (!token) {
				return;
			}

			await fetch(buildApiUrl("/api/favorites/toggle"), {
				method: "POST",
				headers: buildAuthHeaders(token, {
					"Content-Type": "application/json",
				}),
				body: JSON.stringify({ dishId }),
			});
		} catch {
			// keep optimistic local state
		}
	};

	const setReaction = async (dishId: string, rating: ReactionType) => {
		const current = reactions[dishId];

		if (current === rating) {
			setReactions((prev) => {
				const next = { ...prev };
				delete next[dishId];
				return next;
			});

			try {
				const token = shouldSyncProfile ? getStoredAccessToken() : await getOrCreateAccessToken();

				if (!token) {
					return;
				}

				await fetch(buildApiUrl(`/api/reactions?dishId=${dishId}`), {
					method: "DELETE",
					headers: buildAuthHeaders(token),
				});
			} catch {
				// keep local state
			}

			return;
		}

		setReactions((prev) => ({
			...prev,
			[dishId]: rating,
		}));

		try {
			const token = shouldSyncProfile ? getStoredAccessToken() : await getOrCreateAccessToken();

			if (!token) {
				return;
			}

			await fetch(buildApiUrl("/api/reactions"), {
				method: "POST",
				headers: buildAuthHeaders(token, {
					"Content-Type": "application/json",
				}),
				body: JSON.stringify({ dishId, rating }),
			});
		} catch {
			// keep optimistic local state
		}
	};

	return {
		favoriteIds,
		reactions,
		summary,
		isFavorite: (dishId: string) => favoriteIds.has(dishId),
		getReaction: (dishId: string) => reactions[dishId],
		toggleFavorite,
		setReaction,
	};
};
