import { useIonRouter } from "@ionic/react";
import { i18n } from "../../i18n/i18n";
import s from "./AuthRequiredModal.module.scss";

type AuthRequiredModalProps = {
	isOpen: boolean;
	onClose: () => void;
};

export const AuthRequiredModal = ({ isOpen, onClose }: AuthRequiredModalProps) => {
	const router = useIonRouter();

	if (!isOpen) {
		return null;
	}

	const openAuth = (path: "/login" | "/register") => {
		onClose();
		router.push(path, "forward", "push");
	};

	return (
		<div className={s.overlay}>
			<section className={s.card} role="dialog" aria-modal="true">
				<div className={s.badge}>{i18n.authRequiredBadge}</div>
				<h2>{i18n.authRequiredTitle}</h2>
				<p>{i18n.authRequiredText}</p>
				<div className={s.actions}>
					<button type="button" className={s.primary} onClick={() => openAuth("/login")}>
						{i18n.authGoLogin}
					</button>
					<button type="button" className={s.secondary} onClick={() => openAuth("/register")}>
						{i18n.authGoRegister}
					</button>
				</div>
				<button type="button" className={s.ghost} onClick={onClose}>
					{i18n.shoppingUndoCancel}
				</button>
			</section>
		</div>
	);
};
