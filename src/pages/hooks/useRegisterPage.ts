import { useIonRouter } from "@ionic/react";
import { useCallback, useState, type FormEvent } from "react";
import { APP_ROUTES } from "../../shared/constants/routes";
import { getAuthErrorMessage } from "../../shared/hooks/api/api-error-message";
import { useAuth } from "../../shared/hooks/use-auth";
import { i18n } from "../../shared/i18n/i18n";

export const useRegisterPage = () => {
	const router = useIonRouter();
	const { register } = useAuth();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [repeatPassword, setRepeatPassword] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");

	const closeAuthPage = useCallback(() => {
		router.push(APP_ROUTES.profile, "back", "replace");
	}, [router]);

	const handleSubmit = useCallback(async (event: FormEvent) => {
		event.preventDefault();
		setError("");

		if (password !== repeatPassword) {
			setError(i18n.authPasswordMismatch);
			return;
		}

		setIsSubmitting(true);

		try {
			await register(email.trim(), password);
			router.push(APP_ROUTES.profile, "root", "replace");
		} catch (error) {
			setError(getAuthErrorMessage(error));
		} finally {
			setIsSubmitting(false);
		}
	}, [email, password, register, repeatPassword, router]);

	const openLogin = useCallback(() => {
		router.push(APP_ROUTES.login, "back", "replace");
	}, [router]);

	return {
		email,
		setEmail,
		password,
		setPassword,
		repeatPassword,
		setRepeatPassword,
		isSubmitting,
		error,
		closeAuthPage,
		handleSubmit,
		openLogin,
	};
};
