import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { useEffect, useRef } from 'react';

const COOK_MODE_NOTIFICATION_ID = 24141;

type UseCookModeStepAlertsParams = {
  dishName: string;
  activeStepIndex: number;
  totalSteps: number;
  timeLeft: number;
  isTimerRunning: boolean;
  currentStepText: string;
  nextStepText: string;
  isLastStep: boolean;
};

const isNativeApp = () => Capacitor.isNativePlatform();

const ensureNotificationPermission = async () => {
  const current = await LocalNotifications.checkPermissions();

  if (current.display === 'granted') {
    return true;
  }

  const requested = await LocalNotifications.requestPermissions();
  return requested.display === 'granted';
};

const scheduleStepNotification = async ({
  dishName,
  activeStepIndex,
  totalSteps,
  timeLeft,
  currentStepText,
  nextStepText,
  isLastStep,
}: UseCookModeStepAlertsParams) => {
  if (!isNativeApp() || timeLeft <= 0) {
    return;
  }

  const hasPermission = await ensureNotificationPermission();

  if (!hasPermission) {
    return;
  }

  await LocalNotifications.cancel({
    notifications: [{ id: COOK_MODE_NOTIFICATION_ID }],
  });
  await LocalNotifications.schedule({
    notifications: [
      {
        id: COOK_MODE_NOTIFICATION_ID,
        title: isLastStep
          ? `${dishName} готово`
          : `Этап ${activeStepIndex + 1} завершен`,
        body: isLastStep
          ? 'Можно завершить режим готовки и оценить блюдо.'
          : `Пора перейти к шагу ${Math.min(activeStepIndex + 2, totalSteps)}: ${nextStepText || currentStepText}`,
        schedule: { at: new Date(Date.now() + timeLeft * 1000) },
        sound: 'default',
      },
    ],
  });
};

export const useCookModeStepAlerts = (params: UseCookModeStepAlertsParams) => {
  const completedStepRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isNativeApp()) {
      return;
    }

    if (!params.isTimerRunning || params.timeLeft <= 0) {
      void LocalNotifications.cancel({
        notifications: [{ id: COOK_MODE_NOTIFICATION_ID }],
      });
      return;
    }

    void scheduleStepNotification(params);
  }, [params.activeStepIndex, params.dishName, params.isTimerRunning]);

  useEffect(() => {
    if (!isNativeApp() || params.timeLeft > 0) {
      return;
    }

    void LocalNotifications.cancel({
      notifications: [{ id: COOK_MODE_NOTIFICATION_ID }],
    });
  }, [params.timeLeft]);

  useEffect(() => {
    if (
      params.timeLeft > 0 ||
      completedStepRef.current === params.activeStepIndex
    ) {
      return;
    }

    completedStepRef.current = params.activeStepIndex;
    window.navigator?.vibrate?.([180, 90, 180]);

    if (!isNativeApp()) {
      return;
    }

    void Haptics.notification({ type: NotificationType.Success });
    void Haptics.impact({ style: ImpactStyle.Medium });
  }, [params.activeStepIndex, params.timeLeft]);

  useEffect(() => {
    completedStepRef.current = null;
  }, [params.activeStepIndex]);

  useEffect(
    () => () => {
      if (!isNativeApp()) {
        return;
      }

      void LocalNotifications.cancel({
        notifications: [{ id: COOK_MODE_NOTIFICATION_ID }],
      });
    },
    [],
  );
};
