import { useCallback, useState, type FormEvent } from 'react';
import { APP_ROUTES } from '../../shared/constants/routes';
import { getAuthErrorMessage } from '../../shared/hooks/api/api-error-message';
import { useAuth } from '../../shared/hooks/use-auth';
import { useAppNavigation } from '../../shared/hooks/use-app-navigation';
import { i18n } from '../../shared/i18n/i18n';

export const useLoginPage = () => {
  const { open, reset } = useAppNavigation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const closeAuthPage = useCallback(() => {
    open(APP_ROUTES.profile, true);
  }, [open]);

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      setError('');
      setIsSubmitting(true);

      try {
        await login(email.trim(), password);
        reset(APP_ROUTES.profile);
      } catch (error) {
        setError(getAuthErrorMessage(error));
      } finally {
        setIsSubmitting(false);
      }
    },
    [email, login, password, reset],
  );

  const openRegister = useCallback(() => {
    open(APP_ROUTES.register, true);
  }, [open]);

  return {
    email,
    setEmail,
    password,
    setPassword,
    isSubmitting,
    error,
    closeAuthPage,
    handleSubmit,
    openRegister,
  };
};
