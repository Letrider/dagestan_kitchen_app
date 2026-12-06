import type { ButtonHTMLAttributes, ReactNode } from 'react';
import s from './AppButton.module.scss';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type AppButtonSize = 'sm' | 'md' | 'lg';

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  fullWidth?: boolean;
};

export const AppButton = ({
  className,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  type = 'button',
  ...props
}: AppButtonProps) => (
  <button
    type={type}
    className={`${s.button} ${s[`variant${variant.charAt(0).toUpperCase()}${variant.slice(1)}`]} ${s[`size${size.charAt(0).toUpperCase()}${size.slice(1)}`]} ${fullWidth ? s.fullWidth : ''} ${className ?? ''}`}
    {...props}
  >
    {children}
  </button>
);
