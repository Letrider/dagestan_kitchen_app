import type { ReactNode, SVGProps } from 'react';

export interface IconProps
  extends Omit<SVGProps<SVGSVGElement>, 'width' | 'height'> {
  /** Width in px; height follows the icon's aspect ratio. */
  size?: number;
}

interface IconDefinition {
  displayName: string;
  width: number;
  height: number;
  children: ReactNode;
}

/**
 * Builds an SVG icon that inherits its colour from `currentColor`.
 * Icons are decorative unless `aria-label` is passed.
 */
export const createIcon = ({
  displayName,
  width,
  height,
  children,
}: IconDefinition) => {
  const Icon = ({ size = width, ...props }: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={(size * height) / width}
      fill="none"
      aria-hidden={props['aria-label'] ? undefined : true}
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );

  Icon.displayName = displayName;

  return Icon;
};
