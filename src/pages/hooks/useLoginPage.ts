import { useIonRouter } from "@ionic/react";
import { useCallback, useState, type FormEvent } from "react";
import { APP_ROUTES } from "../../shared/constants/routes";
import { getAuthErrorMessage } from "../../shared/hooks/api/api-error-message";
import { useAuth } from "../../shared/hooks/use-auth";
import { i18n } from "../../shared/i18n/i18n";

export const useLoginPage = () => {
	const router = useIonRouter();
	const { login } = useAuth();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");

	const closeAuthPage = useCallback(() => {
		router.push(APP_ROUTES.profile, "back", "replace");
	}, [router]);

	const handleSubmit = useCallback(async (event: FormEvent) => {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);

		try {
			await login(email.trim(), password);
			router.push(APP_ROUTES.profile, "root", "replace");
		} catch (error) {
			setError(getAuthErrorMessage(error));
		} finally {
			setIsSubmitting(false);
		}
	}, [email, login, password, router]);

	const openRegister = useCallback(() => {
		router.push(APP_ROUTES.register, "forward", "replace");
	}, [router]);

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
