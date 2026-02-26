import s from './SearchIcon.module.scss'; // You can use this for styling if needed

interface Props {
	className?: string; // Optional className prop for additional styling
}

export const FavoriteIcon = ({ className }: Props) => (
	<svg className={className} width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path d="M13.2971 4.89822L12.5002 5.7544L11.7032 4.89822C9.50259 2.53393 5.93463 2.53393 3.73398 4.89821C1.53333 7.2625 1.53333 11.0958 3.73398 13.4601L10.9063 21.1657C11.7866 22.1114 13.2138 22.1114 14.094 21.1657L21.2663 13.4601C23.467 11.0958 23.467 7.2625 21.2663 4.89822C19.0657 2.53393 15.4977 2.53393 13.2971 4.89822Z" stroke="#FF734A" strokeWidth="2.5" stroke-linejoin="round" />
	</svg>
);