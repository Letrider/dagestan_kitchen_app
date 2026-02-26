import { useEffect, useMemo, useState } from 'react';
import { ReactionSummary, ReactionType } from '../types';
import { buildApiUrl } from './api/api-url';

const FAVORITES_STORAGE_KEY = 'dagestan_favorite_dishes';
const REACTIONS_STORAGE_KEY = 'dagestan_dish_reactions';
const USER_ID_STORAGE_KEY = 'dagestan_guest_user_id';

const getOrCreateUserId = () => {
	const existing = localStorage.getItem(USER_ID_STORAGE_KEY);
	if (existing) {
		return existing;
	}

	const next = typeof crypto !== 'undefined' && 'randomUUID' in crypto
		? crypto.randomUUID()
		: `guest-${Date.now()}-${Math.random().toString(16).slice(2)}`;

	localStorage.setItem(USER_ID_STORAGE_KEY, next);
	return next;
};

type BackendFavorite = {
	dishId: string;
};

type BackendReaction = {
	dishId: string;
	type: ReactionType;
};

const toReactionSummary = (value: unknown): ReactionSummary => {
	if (!value || typeof value !== 'object') {
		return {};
	}

	return value as ReactionSummary;
};

export const useDishEngagement = (dishIds: string[] = []) => {
	const userId = useMemo(() => getOrCreateUserId(), []);
	const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
	const [reactions, setReactions] = useState<Record<string, ReactionType>>({});
	const [summary, setSummary] = useState<ReactionSummary>({});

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
			try {
				const [favoriteRes, reactionRes] = await Promise.all([
					fetch(buildApiUrl(`/api/favorites?userId=${userId}`)),
					fetch(buildApiUrl(`/api/reactions?userId=${userId}`)),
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
						acc[current.dishId] = current.type;
						return acc;
					}, {});
					setReactions(reactionMap);
				}
			} catch {
				// fallback to local state only
			}
		};

		loadRemoteState();
	}, [userId]);

	useEffect(() => {
		const loadSummary = async () => {
			if (!dishIds.length) {
				setSummary({});
				return;
			}

			try {
				const response = await fetch(buildApiUrl(`/api/reactions/summary?dishIds=${dishIds.join(',')}`));

				if (!response.ok) {
					return;
				}

				const data = toReactionSummary(await response.json());
				setSummary(data);
			} catch {
				const localSummary = dishIds.reduce<ReactionSummary>((acc, dishId) => {
					const ownReaction = reactions[dishId];
					acc[dishId] = {
						like: ownReaction === 'like' ? 1 : 0,
						love: ownReaction === 'love' ? 1 : 0,
						fire: ownReaction === 'fire' ? 1 : 0,
					};
					return acc;
				}, {});

				setSummary(localSummary);
			}
		};

		loadSummary();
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

		try {
			await fetch(buildApiUrl('/api/favorites/toggle'), {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ userId, dishId }),
			});
		} catch {
			// keep optimistic local state
		}
	};

	const setReaction = async (dishId: string, type: ReactionType) => {
		const current = reactions[dishId];

		if (current === type) {
			setReactions((prev) => {
				const next = { ...prev };
				delete next[dishId];
				return next;
			});

			try {
				await fetch(buildApiUrl(`/api/reactions?userId=${userId}&dishId=${dishId}`), {
					method: 'DELETE',
				});
			} catch {
				// keep local state
			}

			return;
		}

		setReactions((prev) => ({
			...prev,
			[dishId]: type,
		}));

		try {
			await fetch(buildApiUrl('/api/reactions'), {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ userId, dishId, type }),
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
