import { createSVGIcon } from '../SVGIcon';
import LogoIconSVG from './LogoIcon.svg?react';

export const LogoIcon = createSVGIcon(LogoIconSVG, {
  displayName: 'LogoIcon',
  defaultWidth: 140,
  defaultHeight: 140,
  defaultUnit: 'vh',
});
