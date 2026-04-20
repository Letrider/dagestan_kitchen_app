import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { FormEvent, useState } from 'react';
import { CircleButton } from '../components/UI/CircleButton/CircleButton';
import { CloseIcon } from '../components/icons/CloseIcon/CloseIcon';
import { LogoIcon } from '../components/icons/LogoIcon/LogoIcon';
import { useAuth } from '../shared/hooks/use-auth';
import { i18n } from '../shared/i18n/i18n';
import s from './Auth.module.scss';

export const Register = () => {
	const router = useIonRouter();
	const { register } = useAuth();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [repeatPassword, setRepeatPassword] = useState('');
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

		if (password !== repeatPassword) {
			setError(i18n.authPasswordMismatch);
			return;
		}

		setIsSubmitting(true);

		try {
			await register(email.trim(), password);
			router.push('/profile', 'root', 'replace');
		} catch {
			setError(i18n.authErrorCommon);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<IonPage data-route="/register">
			<IonContent fullscreen>
				<div className={s.body}>
					<CircleButton className={s.closeBtn} size="sm" onClick={closeAuthPage}>
						<CloseIcon width={16} height={16} />
					</CircleButton>
					<div className={s.logoContainer}>
						<LogoIcon width={104} height={104} />
					</div>
					<h1 className={s.title}>{i18n.authRegisterTitle}</h1>

					<form id="register-form" className={s.card} onSubmit={handleSubmit}>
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

						<label className={s.field}>
							<span>{i18n.authRepeatPasswordLabel}</span>
							<input
								type="password"
								required
								minLength={8}
								value={repeatPassword}
								onChange={(event) => setRepeatPassword(event.target.value)}
								placeholder={i18n.authRepeatPasswordPlaceholder}
							/>
						</label>

						{error && <div className={s.error}>{error}</div>}
					</form>

					<div className={s.switchRow}>
						<span>{i18n.authHasAccount}</span>
						<button type="button" className={s.linkBtn} onClick={() => router.push('/login', 'back', 'replace')}>
							{i18n.authGoLogin}
						</button>
					</div>

					<button className={s.primaryBtn} type="submit" form="register-form" disabled={isSubmitting}>
						{isSubmitting ? i18n.authLoading : i18n.authRegisterSubmit}
					</button>
				</div>
			</IonContent>
		</IonPage>
	);
};
