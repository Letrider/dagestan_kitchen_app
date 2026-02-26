import { useState } from "react";
import s from './CircleButton.module.scss';

interface CircleButtonProps {
	className?: string;
	onClick?: () => void;
	children: React.ReactNode;
}

export const CircleButton = ({ className, onClick, children, ...props }: CircleButtonProps) => {
	const [isPressed, setIsPressed] = useState(false);

	return (
		<div
			onClick={onClick}
			onMouseDown={() => setIsPressed(true)}
			onMouseUp={() => setIsPressed(false)}
			onMouseLeave={() => setIsPressed(false)}
			onTouchStart={() => setIsPressed(true)}
			onTouchEnd={() => setIsPressed(false)}
			className={`${s['CircleButton']} ${isPressed ? s['active'] : ''} ${className ?? ''}`}
			{...props}
		>
			{children}
		</div>
	);
};
