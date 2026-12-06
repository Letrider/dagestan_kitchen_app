import s from './Button.module.scss';

interface ButtonProps {
  onClick?: () => void;
  className?: string;
  isActive?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

export const Button = ({
  children,
  className,
  isActive = false,
  onClick,
  disabled = false,
  ...props
}: ButtonProps) => {
  const buttonClassName = [
    s['button'],
    className,
    isActive ? s['active'] : '',
    disabled ? s['disabled'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={buttonClassName}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isActive}
      {...props}
    >
      {children}
    </button>
  );
};
