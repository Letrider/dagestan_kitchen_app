import { vh, vw } from '@/shared/utils/calc-size';
import React, { SVGProps } from 'react';

export interface SVGIconProps extends SVGProps<SVGSVGElement> {
  className?: string;
  width?: string | number;
  height?: string | number;
  unit?: 'vh' | 'vw' | 'px';
}

const sizeToValue = (
  size: string | number | undefined,
  unit: 'vh' | 'vw' | 'px' = 'vh',
): string | undefined => {
  if (size === undefined) return undefined;
  if (typeof size === 'number') {
    if (unit === 'vh') return vh(size);
    if (unit === 'vw') return vw(size);
    return `${size}px`;
  }
  return size;
};

export const SVGIcon: React.FC<SVGIconProps> = ({
  className,
  width,
  height,
  unit = 'vh',
  ...props
}) => {
  const style = {
    width: sizeToValue(width, unit),
    height: sizeToValue(height, unit),
  };

  return <svg className={className} style={style} {...props} />;
};
