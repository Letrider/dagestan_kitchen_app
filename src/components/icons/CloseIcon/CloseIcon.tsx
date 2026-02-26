import s from './CloseIcon.module.scss';

interface CloseIconProps {
	className?: string;
}

export const CloseIcon = ({ className, ...props }: CloseIconProps) => {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" className={`${s['CloseIcon']} ${className}`} viewBox="0 0 24 24" fill="none" {...props}>
			<rect y="2.12109" width="3" height="30" rx="1.5" transform="rotate(-45 0 2.12109)" fill="white" />
			<rect x="21.6641" y="0.660156" width="3" height="30" rx="1.5" transform="rotate(45 21.6641 0.660156)" fill="white" />
		</svg>
	);
};
