import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import s from './IconButton.module.scss';

export type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type IconButtonVariant = 'accent' | 'light' | 'ghost';

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Icon element; it inherits the button's `color`. */
  icon: ReactNode;
  /** Accessible name — icon-only buttons have no visible text. */
  label: string;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      label,
      size = 'md',
      variant = 'accent',
      className,
      type = 'button',
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      className={[s.iconButton, s[size], s[variant], className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {icon}
    </button>
  ),
);

IconButton.displayName = 'IconButton';
