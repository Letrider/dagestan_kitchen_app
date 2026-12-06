import { ArrowFromCenterToBottomLeft } from './ArrowFromCenterToBottomLeft';
import { ArrowFromCenterToTopRight } from './ArrowFromCenterToTopRight';

export const Arrows = {
  ArrowFromCenterToBottomLeft,
  ArrowFromCenterToTopRight,
};

export type ArrowComponentKey = keyof typeof Arrows;
