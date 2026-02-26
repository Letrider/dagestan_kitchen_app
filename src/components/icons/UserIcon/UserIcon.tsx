


import s from './UserIcon.module.css'; // You can use this for styling if needed

interface Props {
	className?: string; // Optional className prop for additional styling
}

export const UserIcon = ({ className }: Props) => (
	<svg className={className} width="30" height="38" viewBox="0 0 30 38" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path fillRule="evenodd" clipRule="evenodd" d="M14.9825 17.0923C19.5071 17.0923 23.175 13.378 23.175 8.79616C23.175 4.21432 19.5071 0.5 14.9825 0.5C10.4579 0.5 6.79004 4.21432 6.79004 8.79616C6.79004 13.378 10.4579 17.0923 14.9825 17.0923ZM14.9814 37.8325C22.8994 37.8325 29.3182 34.1182 29.3182 29.5364C29.3182 24.9545 22.8994 21.2402 14.9814 21.2402C7.06336 21.2402 0.644531 24.9545 0.644531 29.5364C0.644531 34.1182 7.06336 37.8325 14.9814 37.8325Z" fill="white" />
	</svg>
)

