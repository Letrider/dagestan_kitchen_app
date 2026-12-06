import { ReactNode } from 'react';
import { AuthProvider } from '../../shared/hooks/use-auth';

type AppProvidersProps = {
  children: ReactNode;
};

export const AppProviders = ({ children }: AppProvidersProps) => {
  return <AuthProvider>{children}</AuthProvider>;
};
