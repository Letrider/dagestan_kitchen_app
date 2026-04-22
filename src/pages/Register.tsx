import { IonContent, IonPage } from '@ionic/react';
import { CircleButton } from '../components/UI/CircleButton/CircleButton';
import { CloseIcon } from '../components/icons/CloseIcon/CloseIcon';
import { LogoIcon } from '../components/icons/LogoIcon/LogoIcon';
import { i18n } from '../shared/i18n/i18n';
import { useRegisterPage } from './hooks/useRegisterPage';
import s from './Auth.module.scss';

export const Register = () => {
	const {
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
	} = useRegisterPage();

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
						<button type="button" className={s.linkBtn} onClick={openLogin}>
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
