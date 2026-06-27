import { ButtonHTMLAttributes } from "react";
import { GoBackIcon } from "../../icons/GoBack/GoBack";
import s from './GoBackButton.module.scss';

interface GoBackButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {}

export const GoBackButton = ({ className, ...props }: GoBackButtonProps) => {
	return (
		<button
			type="button"
			className={`${s['goBackButton']} ${className ?? ""}`}
			{...props}
		>
			<GoBackIcon />
		</button>
	);
};
