import { IonImg } from '@ionic/react';
import { useMemo, useState } from 'react';
import s from './IonImageWithFallback.module.scss';

type IonImageWithFallbackProps = React.ComponentProps<typeof IonImg> & {
  fallbackText?: string;
  fallbackClassName?: string;
};

export const IonImageWithFallback: React.FC<IonImageWithFallbackProps> = ({
  src,
  alt,
  className,
  fallbackText = 'No image',
  fallbackClassName,
  onIonError,
  ...props
}) => {
  const [hasError, setHasError] = useState(!src);

  const normalizedSrc = useMemo(() => {
    if (!src) {
      return undefined;
    }

    if (typeof src === 'string' && src.trim().length === 0) {
      return undefined;
    }

    return src;
  }, [src]);

  if (hasError) {
    return (
      <div
        className={`${s.fallback} ${fallbackClassName || ''}`.trim()}
        aria-label={alt || fallbackText}
      >
        <span className={s.icon} aria-hidden>
          🍽️
        </span>
        <span className={s.text}>{fallbackText}</span>
      </div>
    );
  }

  return (
    <IonImg
      {...props}
      src={normalizedSrc}
      alt={alt}
      className={className}
      onIonError={(event) => {
        setHasError(true);
        onIonError?.(event);
      }}
    />
  );
};
