import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AuthSessionUser,
  clearAccessToken,
  fetchCurrentUser,
  getOrCreateAccessToken,
  getStoredAccessToken,
  getStoredAuthUser,
  loginWithEmail,
  registerWithEmail,
} from './api/auth-token';

type AuthContextValue = {
  user: AuthSessionUser | null;
  isLoading: boolean;
  isGuest: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    city: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const resolveCurrentUser = async () => {
  const token = await getOrCreateAccessToken();
  const remoteUser = await fetchCurrentUser(token);
  return remoteUser;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthSessionUser | null>(getStoredAuthUser());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      setIsLoading(true);

      try {
        const nextUser = await resolveCurrentUser();
        setUser(nextUser);
      } catch {
        clearAccessToken();
        const fallbackUser = await resolveCurrentUser();
        setUser(fallbackUser);
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isGuest: Boolean(user?.isGuest ?? true),
      login: async (email, password) => {
        const token = await loginWithEmail(email, password);
        const nextUser = await fetchCurrentUser(token);
        setUser(nextUser);
      },
      register: async (email, password, name, city) => {
        const token = await registerWithEmail(email, password, name, city);
        const nextUser = await fetchCurrentUser(token);
        setUser(nextUser);
      },
      logout: async () => {
        clearAccessToken();
        const guestUser = await resolveCurrentUser();
        setUser(guestUser);
      },
      refreshUser: async () => {
        const token = getStoredAccessToken();

        if (!token) {
          const guestUser = await resolveCurrentUser();
          setUser(guestUser);
          return;
        }

        const nextUser = await fetchCurrentUser(token);
        setUser(nextUser);
      },
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};
