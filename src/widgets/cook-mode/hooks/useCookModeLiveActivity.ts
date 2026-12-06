import { useEffect, useRef } from 'react';
import {
  CookingLiveActivity,
  CookingLiveActivityPayload,
} from '../../../shared/native/cooking-live-activity';

export const useCookModeLiveActivity = (
  payload: CookingLiveActivityPayload | null,
  dishId?: string,
) => {
  const hasStartedLiveActivityRef = useRef(false);

  useEffect(() => {
    if (!payload) {
      return;
    }

    if (!hasStartedLiveActivityRef.current) {
      hasStartedLiveActivityRef.current = true;
      void CookingLiveActivity.start(payload);
      return;
    }

    void CookingLiveActivity.update(payload);
  }, [payload]);

  useEffect(() => {
    if (!dishId) {
      return;
    }

    return () => {
      hasStartedLiveActivityRef.current = false;
      void CookingLiveActivity.end();
    };
  }, [dishId]);
};
