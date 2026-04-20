import { CircleButton } from "../../../components/UI/CircleButton/CircleButton";
import { CloseIcon } from "../../../components/icons/CloseIcon/CloseIcon";
import { i18n } from "../../../shared/i18n/i18n";
import s from "./CookModeContent.module.scss";

type CookModeHeaderProps = {
	dishName: string;
	onClose: () => void;
};

export const CookModeHeader = ({ dishName, onClose }: CookModeHeaderProps) => (
	<header className={s.header}>
		<CircleButton size="sm" onClick={onClose}>
			<CloseIcon width={16} height={16} />
		</CircleButton>
		<div>
			<span>{i18n.cookModeTitle}</span>
			<h1>{dishName}</h1>
		</div>
	</header>
);
