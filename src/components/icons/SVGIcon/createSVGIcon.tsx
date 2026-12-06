import { vh, vw } from '@/shared/utils/calc-size';
import React, { SVGProps } from 'react';
import { SVGIconProps } from './SVGIcon';

export interface CreateIconProps {
  displayName: string;
  defaultWidth?: number;
  defaultHeight?: number;
  defaultUnit?: 'vh' | 'vw' | 'px';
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

/**
 * Factory function to create SVG icon components with consistent sizing
 *
 * @example
 * // CloseIcon.tsx
 * import { createSVGIcon } from '@/components/icons/SVGIcon/createSVGIcon';
 * import CloseIconSVG from './CloseIcon.svg?react';
 *
 * export const CloseIcon = createSVGIcon(CloseIconSVG, {
 * 	displayName: 'CloseIcon',
 * 	defaultWidth: 24,
 * 	defaultHeight: 24,
 * 	defaultUnit: 'vh',
 * });
 */
export const createSVGIcon = (
  SVGComponent: React.ComponentType<SVGProps<SVGSVGElement>>,
  {
    displayName,
    defaultWidth,
    defaultHeight,
    defaultUnit = 'vh',
  }: CreateIconProps,
): React.FC<SVGIconProps> => {
  const Icon: React.FC<SVGIconProps> = ({
    className,
    width = defaultWidth,
    height = defaultHeight,
    unit = defaultUnit,
    ...props
  }) => {
    const style = {
      width: sizeToValue(width, unit),
      height: sizeToValue(height, unit),
    };

    return <SVGComponent className={className} style={style} {...props} />;
  };

  Icon.displayName = displayName;

  return Icon;
};
