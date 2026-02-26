import { IonButton } from "@ionic/react";
import s from './Button.module.scss';

interface ButtonProps {
	onClick?: () => void;
	className?: string;
	isActive?: boolean;
	children?: React.ReactNode;
}

export const Button = ({ children, className, isActive = false, onClick, ...props }: ButtonProps) => {
	return (
		<div
			className={`${s['button']} ${className} ${isActive ? s['active'] : ''}`}
			onClick={onClick}
			{...props}
		>
			{children}
		</div>
	);
};
