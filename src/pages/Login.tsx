import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { FormEvent, useState } from 'react';
import { CircleButton } from '../components/UI/CircleButton/CircleButton';
import { CloseIcon } from '../components/icons/CloseIcon/CloseIcon';
import { LogoIcon } from '../components/icons/LogoIcon/LogoIcon';
import { useAuth } from '../shared/hooks/use-auth';
import { i18n } from '../shared/i18n/i18n';
import s from './Auth.module.scss';

export const Login = () => {
	const router = useIonRouter();
	const { login } = useAuth();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState('');

	const closeAuthPage = () => {
		if (router.canGoBack()) {
			router.goBack();
			return;
		}

		router.push('/profile', 'back', 'replace');
	};

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault();
		setError('');
		setIsSubmitting(true);

		try {
			await login(email.trim(), password);
			router.push('/profile', 'root', 'replace');
		} catch {
			setError(i18n.authErrorCommon);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<IonPage data-route="/login">
			<IonContent fullscreen>
				<div className={s.body}>
					<CircleButton className={s.closeBtn} size="sm" onClick={closeAuthPage}>
						<CloseIcon width={16} height={16} />
					</CircleButton>
					<div className={s.logoContainer}>
						<LogoIcon width={104} height={104} />
					</div>
					<h1 className={s.title}>{i18n.authLoginTitle}</h1>

					<form id="login-form" className={s.card} onSubmit={handleSubmit}>
						<label className={s.field}>
							<span>{i18n.authEmailLabel}</span>
							<input
								type="email"
								required
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								placeholder={i18n.authEmailPlaceholder}
							/>
						</label>

						<label className={s.field}>
							<span>{i18n.authPasswordLabel}</span>
							<input
								type="password"
								required
								minLength={8}
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								placeholder={i18n.authPasswordPlaceholder}
							/>
						</label>

						{error && <div className={s.error}>{error}</div>}
					</form>

					<div className={s.switchRow}>
						<span>{i18n.authNoAccount}</span>
						<button type="button" className={s.linkBtn} onClick={() => router.push('/register', 'forward', 'replace')}>
							{i18n.authGoRegister}
						</button>
					</div>

					<button className={s.primaryBtn} type="submit" form="login-form" disabled={isSubmitting}>
						{isSubmitting ? i18n.authLoading : i18n.authLoginSubmit}
					</button>
				</div>
			</IonContent>
		</IonPage>
	);
};
