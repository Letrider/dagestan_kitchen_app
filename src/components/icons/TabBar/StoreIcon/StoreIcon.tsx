import s from './SearchIcon.module.scss'; // You can use this for styling if needed

interface Props {
	className?: string; // Optional className prop for additional styling
}

export const StoreIcon = ({ className }: Props) => (
	<svg className={className} width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path d="M20.8332 12.5V18.75C20.8332 21.0512 18.9677 22.9167 16.6665 22.9167H8.33317C6.03198 22.9167 4.1665 21.0512 4.1665 18.75V12.5" stroke="#FF734A" strokeWidth="2" stroke-linejoin="round" />
		<path d="M17.4674 2.08325H7.53253C5.63945 2.08325 3.9371 3.37987 3.23403 5.35726L2.44446 7.57791C2.20545 8.25012 2.04024 8.96944 2.21457 9.66125C2.62743 11.2997 3.96688 12.4999 5.55553 12.4999C7.47318 12.4999 9.02775 10.751 9.02775 8.59367C9.02775 10.751 10.5823 12.4999 12.5 12.4999C14.4176 12.4999 15.9722 10.751 15.9722 8.59367C15.9722 10.751 17.5268 12.4999 19.4444 12.4999C21.0331 12.4999 22.3725 11.2997 22.7854 9.66125C22.9597 8.96944 22.7945 8.25012 22.5555 7.57791L21.7659 5.35726C21.0628 3.37987 19.3605 2.08325 17.4674 2.08325Z" stroke="#FF734A" strokeWidth="2" stroke-linejoin="round" />
		<path d="M9.375 19.7917C9.375 18.0659 10.7741 16.6667 12.5 16.6667C14.2259 16.6667 15.625 18.0659 15.625 19.7917V22.9167H9.375V19.7917Z" stroke="#FF734A" strokeWidth="2" stroke-linejoin="round" />
	</svg>
);