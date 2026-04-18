import { createSVGIcon } from '../SVGIcon';
import CloseIconSVG from './CloseIcon.svg?react';

export const CloseIcon = createSVGIcon(CloseIconSVG, {
	displayName: 'CloseIcon',
	defaultWidth: 24,
	defaultHeight: 24,
	defaultUnit: 'vh',
});
