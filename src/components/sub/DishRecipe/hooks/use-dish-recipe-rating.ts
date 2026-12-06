import { useEffect, useState } from 'react';
import { buildApiUrl } from '../../../../shared/hooks/api/api-url';
import {
  buildAuthHeaders,
  getStoredAccessToken,
} from '../../../../shared/hooks/api/auth-token';

type DishRatingResponse = {
  dishId: string;
  average: number;
  votes: number;
  userRating: number | null;
};

export const useDishRecipeRating = (dishId: string, isGuest: boolean) => {
  const [userDishRating, setUserDishRating] = useState(0);
  const [dishRatingAverage, setDishRatingAverage] = useState(0);
  const [dishRatingVotes, setDishRatingVotes] = useState(0);
  const [isSavingRating, setIsSavingRating] = useState(false);
  const [showRatingAuthPrompt, setShowRatingAuthPrompt] = useState(false);

  useEffect(() => {
    if (isGuest) {
      setUserDishRating(0);
      setDishRatingAverage(0);
      setDishRatingVotes(0);
      setShowRatingAuthPrompt(false);
      return;
    }

    const loadDishRating = async () => {
      try {
        const token = getStoredAccessToken();

        if (!token) {
          setShowRatingAuthPrompt(true);
          return;
        }

        const response = await fetch(
          buildApiUrl(
            `/api/dishes/rating?dishId=${encodeURIComponent(dishId)}`,
          ),
          {
            headers: buildAuthHeaders(token),
          },
        );

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            setShowRatingAuthPrompt(true);
          }
          return;
        }

        const data = (await response.json()) as DishRatingResponse;
        setUserDishRating(data.userRating ?? 0);
        setDishRatingAverage(data.average ?? 0);
        setDishRatingVotes(data.votes ?? 0);
        setShowRatingAuthPrompt(false);
      } catch {
        setUserDishRating(0);
        setDishRatingAverage(0);
        setDishRatingVotes(0);
      }
    };

    loadDishRating();
  }, [dishId, isGuest]);

  const submitDishRating = async (rating: number) => {
    if (isGuest) {
      setShowRatingAuthPrompt(true);
      return;
    }

    setUserDishRating(rating);
    setIsSavingRating(true);

    try {
      const token = getStoredAccessToken();

      if (!token) {
        setShowRatingAuthPrompt(true);
        return;
      }

      const response = await fetch(buildApiUrl('/api/dishes/rating'), {
        method: 'POST',
        headers: buildAuthHeaders(token, {
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          dishId,
          rating,
        }),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          setShowRatingAuthPrompt(true);
        }
        return;
      }

      const data = (await response.json()) as DishRatingResponse;
      setUserDishRating(data.userRating ?? rating);
      setDishRatingAverage(data.average ?? rating);
      setDishRatingVotes(data.votes ?? 0);
      setShowRatingAuthPrompt(false);
    } finally {
      setIsSavingRating(false);
    }
  };

  return {
    userDishRating,
    dishRatingAverage,
    dishRatingVotes,
    isSavingRating,
    showRatingAuthPrompt,
    closeRatingAuthPrompt: () => setShowRatingAuthPrompt(false),
    submitDishRating,
  };
};
