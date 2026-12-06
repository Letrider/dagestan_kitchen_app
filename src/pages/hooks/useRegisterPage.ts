import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { APP_ROUTES } from '../../shared/constants/routes';
import { getAuthErrorMessage } from '../../shared/hooks/api/api-error-message';
import { useAuth } from '../../shared/hooks/use-auth';
import { useAppNavigation } from '../../shared/hooks/use-app-navigation';
import { fetchRegistrationCities } from '../../shared/hooks/api/auth-token';
import { I18N_getLanguage, i18n } from '../../shared/i18n/i18n';

export const useRegisterPage = () => {
  const { open, reset } = useAppNavigation();
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [step, setStep] = useState(0);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);

  useEffect(() => {
    const query = city.trim();
    if (query.length < 2) {
      setCitySuggestions([]);
      return;
    }

    let cancelled = false;
    const timeout = window.setTimeout(() => {
      void fetchRegistrationCities(query, I18N_getLanguage())
        .then((cities) => {
          if (!cancelled) setCitySuggestions(cities);
        })
        .catch(() => {
          if (!cancelled) setCitySuggestions([]);
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [city]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const closeAuthPage = useCallback(() => {
    open(APP_ROUTES.profile, true);
  }, [open]);

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      setError('');

      if (step === 0 && password !== repeatPassword) {
        setError(i18n.authPasswordMismatch);
        return;
      }
      if (step === 0) {
        setStep(1);
        return;
      }
      if (!name.trim() || !city.trim()) {
        setError('Укажите имя и город.');
        return;
      }

      setIsSubmitting(true);

      try {
        await register(email.trim(), password, name.trim(), city.trim());
        reset(APP_ROUTES.profile);
      } catch (error) {
        setError(getAuthErrorMessage(error));
      } finally {
        setIsSubmitting(false);
      }
    },
    [city, email, name, password, register, repeatPassword, reset, step],
  );

  const openLogin = useCallback(() => {
    open(APP_ROUTES.login, true);
  }, [open]);

  return {
    email,
    setEmail,
    password,
    setPassword,
    repeatPassword,
    setRepeatPassword,
    name,
    setName,
    city,
    setCity,
    step,
    citySuggestions,
    isSubmitting,
    error,
    closeAuthPage,
    handleSubmit,
    openLogin,
  };
};
