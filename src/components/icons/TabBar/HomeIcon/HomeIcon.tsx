import s from './SearchIcon.module.scss'; // You can use this for styling if needed

interface Props {
	className?: string; // Optional className prop for additional styling
}

export const HomeIcon = ({ className }: Props) => (
	<svg className={className} width="23" height="25" viewBox="0 0 23 25" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path d="M15.9013 22.9166V18.7499C15.9013 16.4487 14.0096 14.5833 11.676 14.5833C9.34239 14.5833 7.45064 16.4487 7.45064 18.7499V22.9166M21.183 10.5732V18.7154C21.183 21.0356 19.2913 22.9166 16.9577 22.9166H6.3943C4.0607 22.9166 2.16895 21.0356 2.16895 18.7154V10.5732C2.16895 9.31176 2.73899 8.1171 3.72162 7.31921L9.0033 3.03049C10.5587 1.76751 12.7933 1.76751 14.3487 3.03049L19.6304 7.31921C20.613 8.1171 21.183 9.31176 21.183 10.5732Z" stroke="#FF734A" strokeWidth="2.5" />
	</svg>
);