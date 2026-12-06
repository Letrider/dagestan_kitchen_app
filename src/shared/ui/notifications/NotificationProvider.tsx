import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppToast } from '../../../components/UI/AppToast/AppToast';
import { i18n } from '../../i18n/i18n';

type NotificationVariant = 'danger' | 'success' | 'info';

type NotificationInput = {
  title?: string;
  message: string;
  variant?: NotificationVariant;
  duration?: number;
};

type NotificationItem = NotificationInput & {
  id: number;
};

type NotificationContextValue = {
  notify: (notification: NotificationInput) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
};

const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);

const DEFAULT_DURATION = 2800;

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [activeNotification, setActiveNotification] =
    useState<NotificationItem | null>(null);
  const queueRef = useRef<NotificationItem[]>([]);
  const idRef = useRef(0);

  const flushQueue = useCallback(() => {
    setActiveNotification((current) => {
      if (current || queueRef.current.length === 0) {
        return current;
      }

      return queueRef.current.shift() ?? null;
    });
  }, []);

  useEffect(() => {
    if (!activeNotification && queueRef.current.length > 0) {
      flushQueue();
    }
  }, [activeNotification, flushQueue]);

  const notify = useCallback((notification: NotificationInput) => {
    const isInternetError =
      notification.variant === 'danger' &&
      (notification.title === i18n.connectionLostTitle ||
        notification.message === i18n.connectionLostMessage ||
        notification.message === i18n.commonErrorNetwork);

    if (!isInternetError) {
      return;
    }

    const nextItem: NotificationItem = {
      id: ++idRef.current,
      duration: DEFAULT_DURATION,
      variant: 'info',
      ...notification,
    };

    setActiveNotification((current) => {
      if (!current) {
        return nextItem;
      }

      queueRef.current.push(nextItem);
      return current;
    });
  }, []);

  const value = useMemo<NotificationContextValue>(
    () => ({
      notify,
      success: (message, title) =>
        notify({ message, title, variant: 'success' }),
      error: (message, title) => notify({ message, title, variant: 'danger' }),
      info: (message, title) => notify({ message, title, variant: 'info' }),
    }),
    [notify],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <AppToast
        open={Boolean(activeNotification)}
        title={activeNotification?.title}
        message={activeNotification?.message ?? ''}
        duration={activeNotification?.duration}
        variant={activeNotification?.variant}
        onClose={() => setActiveNotification(null)}
      />
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotifications must be used inside NotificationProvider',
    );
  }

  return context;
};
