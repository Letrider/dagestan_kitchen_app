export const LANGUAGE_KEY = 'app_core_language';

export type DishArrowAnimation = {
  initial: Record<string, number>;
  animate: Record<string, number>;
  exit: Record<string, number>;
  duration: number;
};

export type DishArrowConfig = {
  id: string;
  label: string;
  className: string;
  arrowComponent: string;
  labelPosition?: 'before' | 'after';
  animation: DishArrowAnimation;
};

export type DishMedia = {
  image: string;
  arrows: DishArrowConfig[];
};

export type DishImageVariants = {
  small: string;
  medium: string;
  large: string;
};

export type DishType = {
  readonly id: string;
  readonly name: string;
  readonly categories: string[];
  readonly tags?: string[];
  readonly region?: string;
  readonly isMustTry?: boolean;
  readonly isHalalFriendly?: boolean;
  readonly isVegetarian?: boolean;
  readonly time: number | null;
  readonly img: string;
  readonly imageVariants?: DishImageVariants;
  readonly media?: DishMedia;
  readonly imgClass: string;
  readonly info?: string;
  readonly orderPhraseRu?: string;
  readonly steps: string[];
  readonly stepSeconds?: number[];
  readonly ingredients: string[];
  readonly rate: number;
  readonly persons: number | string;
  readonly size: string;
};

export type PopularItem = {
  title: string;
  img: string;
  category: string;
};

export type DishFilters = {
  search?: string;
  maxTime?: number;
  minRate?: number;
  tags?: string[];
  mustTry?: boolean;
  vegetarianOnly?: boolean;
  halalOnly?: boolean;
};

export type ReactionType = 1 | 2 | 3 | 4 | 5;

export type ReactionSummary = Record<
  string,
  {
    average: number;
    votes: number;
    distribution: {
      '1': number;
      '2': number;
      '3': number;
      '4': number;
      '5': number;
    };
  }
>;

export enum Languages {
  ru = 'ru',
  en = 'en',
  fr = 'fr',
}

export type Coords = {
  lat: number;
  lon: number;
};

export type NearbyPlace = {
  id: string;
  name: string;
  address: string;
  hours: string;
  avgCheck: number;
  lat: number;
  lon: number;
  distanceKm: number;
  taxiMinutes: number;
  taxiPrice: number;
  hasDish: boolean;
};

export type SearchDish = {
  id: string;
  name: string;
  categories: string[];
  img: string;
  imageVariants?: DishImageVariants;
  ingredients: string[];
  rate?: number;
  time?: number | null;
};

export type ShoppingListItem = {
  id: string;
  text: string;
  checked: boolean;
};

export type NearDataItem = {
  title: string;
  value: string;
  note: string;
};
