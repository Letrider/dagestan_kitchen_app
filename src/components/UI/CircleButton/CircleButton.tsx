import { ButtonHTMLAttributes, useState } from "react";
import s from './CircleButton.module.scss';

type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface CircleButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
	className?: string;
	size?: ButtonSize;
	children: React.ReactNode;
}

export const CircleButton = ({ className, onClick, size = 'md', children, ...props }: CircleButtonProps) => {
	const [isPressed, setIsPressed] = useState(false);
	const sizeClass = s[`size-${size}`];

	return (
		<button
			type="button"
			onClick={onClick}
			onMouseDown={() => setIsPressed(true)}
			onMouseUp={() => setIsPressed(false)}
			onMouseLeave={() => setIsPressed(false)}
			onTouchStart={() => setIsPressed(true)}
			onTouchEnd={() => setIsPressed(false)}
			className={`${s['CircleButton']} ${sizeClass} ${isPressed ? s['active'] : ''} ${className ?? ''}`}
			{...props}
		>
			{children}
		</button>
	);
};
