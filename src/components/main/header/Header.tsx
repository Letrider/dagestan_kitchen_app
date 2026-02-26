import { IonMenuButton, useIonRouter } from "@ionic/react";
import { i18n } from "../../../shared/i18n/i18n";
import { MenuIcon } from "../../icons/MenuIcon/MenuIcon";
import { UserIcon } from "../../icons/UserIcon/UserIcon";
import { CircleButton } from "../../UI/CircleButton/CircleButton";
import { GoBackButton } from "../../UI/GoBackButton/GoBackButton";
import s from "./Header.module.scss";

interface HeaderProps {
	currentState?: 'main' | 'dish' | 'clear';
	title: string;
	onExit?: () => void;
}

export const Header = ({
	currentState = 'clear',
	title,
	onExit
}: HeaderProps) => {
	const headerTitle = title || i18n.routeHome;
	const router = useIonRouter();

	const handleGoToProfile = () => {
		router.push('/profile');
	};

	return (
		<header className={s['Header']}>
			<div className={s['container_icons']}>
				{
					currentState === 'dish' ? (
						<GoBackButton onClick={onExit} />
					) : (
						// <div className={`${s['avatar-icon']}`}><UserIcon /></div>
						<CircleButton onClick={handleGoToProfile}>
							<UserIcon />
						</CircleButton>
					)
				}
				<h1 className={s['current_path']}>{headerTitle}</h1>

				<div className={s['rightArea']}>
					<IonMenuButton className={s['menu-icon']} menu="main-side-menu" autoHide={false}>
						<MenuIcon />
					</IonMenuButton>
				</div>
			</div>
		</header>
	);
};