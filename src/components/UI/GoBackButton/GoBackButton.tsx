import { GoBackIcon } from "../../icons/GoBack/GoBack";
import s from './GoBackButton.module.scss';

interface GoBackButtonProps {
	className?: string;
	onClick?: () => void;
}

export const GoBackButton = ({ className, onClick, ...props }: GoBackButtonProps) => {
	return (
		<div onClick={onClick} className={`${s['goBackButton']} ${className}`} {...props}>
			<GoBackIcon />
		</div>
	);
};
