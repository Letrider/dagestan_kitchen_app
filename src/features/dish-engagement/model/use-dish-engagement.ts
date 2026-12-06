import { useEffect, useState } from 'react';
import {
  buildAuthHeaders,
  getStoredAccessToken,
} from '../../../shared/hooks/api/auth-token';
import { requestApi } from '../../../shared/hooks/api/api-client';
import { useAuth } from '../../../shared/hooks/use-auth';
import { ReactionSummary, ReactionType } from '../../../shared/types';

type BackendFavorite = {
  dishId: string;
};

type BackendReaction = {
  dishId: string;
  rating: ReactionType;
};

const toReactionSummary = (value: unknown): ReactionSummary => {
  if (!value || typeof value !== 'object') {
    return {};
  }

  return value as ReactionSummary;
};

export const useDishEngagement = (dishIds: string[] = []) => {
  const { isGuest, isLoading: isAuthLoading, user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [reactions, setReactions] = useState<Record<string, ReactionType>>({});
  const [summary, setSummary] = useState<ReactionSummary>({});
  const [isAuthRequiredOpen, setIsAuthRequiredOpen] = useState(false);
  const shouldSyncProfile = Boolean(user && !isGuest);
  const dishIdsKey = dishIds.join(',');

  useEffect(() => {
    if (isAuthLoading || shouldSyncProfile) {
      return;
    }

    if (isGuest) {
      setFavoriteIds(new Set());
      setReactions({});
    }
  }, [isAuthLoading, isGuest, shouldSyncProfile]);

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

        const [favoriteData, reactionData] = await Promise.all([
          requestApi<BackendFavorite[]>('/api/favorites', {
            headers: buildAuthHeaders(token),
          }),
          requestApi<BackendReaction[]>('/api/reactions', {
            headers: buildAuthHeaders(token),
          }),
        ]);

        if (Array.isArray(favoriteData)) {
          setFavoriteIds(new Set(favoriteData.map((item) => item.dishId)));
        }

        if (Array.isArray(reactionData)) {
          const reactionMap = reactionData.reduce<Record<string, ReactionType>>(
            (acc, current) => {
              acc[current.dishId] = current.rating;
              return acc;
            },
            {},
          );
          setReactions(reactionMap);
        }
      } catch {
        setFavoriteIds(new Set());
        setReactions({});
      }
    };

    void loadRemoteState();
  }, [isAuthLoading, shouldSyncProfile, user?.id]);

  useEffect(() => {
    const loadSummary = async () => {
      if (!dishIdsKey) {
        setSummary({});
        return;
      }

      try {
        const data = toReactionSummary(
          await requestApi<ReactionSummary>(
            `/api/reactions/summary?dishIds=${dishIdsKey}`,
          ),
        );
        setSummary(data);
      } catch {
        setSummary({});
      }
    };

    void loadSummary();
  }, [dishIdsKey]);

  const requireAccount = () => {
    setIsAuthRequiredOpen(true);
  };

  const toggleFavorite = async (dishId: string) => {
    if (!shouldSyncProfile) {
      requireAccount();
      return false;
    }

    const wasFavorite = favoriteIds.has(dishId);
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
      const token = getStoredAccessToken();

      if (!token) {
        requireAccount();
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (wasFavorite) {
            next.add(dishId);
          } else {
            next.delete(dishId);
          }
          return next;
        });
        return false;
      }

      const result = await requestApi<{ active: boolean }>(
        '/api/favorites/toggle',
        {
          method: 'POST',
          headers: buildAuthHeaders(token, {
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ dishId }),
        },
      );
    } catch (toggleError) {
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (wasFavorite) {
          next.add(dishId);
        } else {
          next.delete(dishId);
        }
        return next;
      });
      return false;
    }

    return true;
  };

  const setReaction = async (dishId: string, rating: ReactionType) => {
    if (!shouldSyncProfile) {
      requireAccount();
      return false;
    }

    const current = reactions[dishId];

    if (current === rating) {
      setReactions((prev) => {
        const next = { ...prev };
        delete next[dishId];
        return next;
      });

      try {
        const token = getStoredAccessToken();

        if (!token) {
          requireAccount();
          setReactions((prev) => ({
            ...prev,
            [dishId]: current,
          }));
          return false;
        }

        await requestApi(
          `/api/reactions?dishId=${encodeURIComponent(dishId)}`,
          {
            method: 'DELETE',
            headers: buildAuthHeaders(token),
          },
          { parseJson: false },
        );
      } catch (removeError) {
        setReactions((prev) => ({
          ...prev,
          [dishId]: current,
        }));
        return false;
      }

      return true;
    }

    setReactions((prev) => ({
      ...prev,
      [dishId]: rating,
    }));

    try {
      const token = getStoredAccessToken();

      if (!token) {
        requireAccount();
        setReactions((prev) => {
          const next = { ...prev };
          if (current) {
            next[dishId] = current;
          } else {
            delete next[dishId];
          }
          return next;
        });
        return false;
      }

      await requestApi('/api/reactions', {
        method: 'POST',
        headers: buildAuthHeaders(token, {
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ dishId, rating }),
      });
    } catch (setError) {
      setReactions((prev) => {
        const next = { ...prev };
        if (current) {
          next[dishId] = current;
        } else {
          delete next[dishId];
        }
        return next;
      });
      return false;
    }

    return true;
  };

  return {
    favoriteIds,
    reactions,
    summary,
    isAuthRequiredOpen,
    closeAuthRequired: () => setIsAuthRequiredOpen(false),
    isFavorite: (dishId: string) => favoriteIds.has(dishId),
    getReaction: (dishId: string) => reactions[dishId],
    toggleFavorite,
    setReaction,
  };
};
