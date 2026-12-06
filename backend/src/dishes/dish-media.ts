import { getRecipeImageVariants } from '../authors/recipe-image';

type DishArrowAnimation = {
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

const createChuduArrows = (fillingLabel: string): DishArrowConfig[] => [
  {
    id: 'arrowDough',
    label: 'тесто',
    className: 'chudu-arrowA',
    arrowComponent: 'ArrowFromCenterToBottomLeft',
    labelPosition: 'after',
    animation: {
      initial: { x: -100, opacity: 0 },
      animate: { x: 0, opacity: 1 },
      exit: { x: -100, opacity: 0 },
      duration: 1.2,
    },
  },
  {
    id: 'arrowFilling',
    label: fillingLabel,
    className: 'chudu-arrowB',
    arrowComponent: 'ArrowFromCenterToTopRight',
    labelPosition: 'before',
    animation: {
      initial: { x: 100, opacity: 0 },
      animate: { x: 0, opacity: 1 },
      exit: { x: 100, opacity: 0 },
      duration: 1.2,
    },
  },
];

export const dishMediaMap: Record<string, DishMedia> = {
  dolma: {
    image: '/images/food/traditional-full.png',
    arrows: [],
  },
  chudu_with_pumpkin: {
    image: '/images/food/chudu-full.png',
    arrows: createChuduArrows('тыква'),
  },
  dargin_chudu_meat_potato: {
    image: '/images/food/chudu-full.png',
    arrows: createChuduArrows('мясо и картофель'),
  },
  peanut_halva: {
    image: '/images/food/traditional-full.png',
    arrows: [],
  },
  lamb_shashlik: {
    image: '/images/food/kebab-full.png',
    arrows: [],
  },
  plov: {
    image: '/images/food/plov-full.png',
    arrows: [],
  },
  lecho: {
    image: '/images/food/traditional-full.png',
    arrows: [],
  },
  shurpa: {
    image: '/images/food/traditional-full.png',
    arrows: [],
  },
  urbech_peanut: {
    image: '/images/food/traditional-full.png',
    arrows: [],
  },
  apricot_porridge_with_urbech: {
    image: '/images/food/traditional-full.png',
    arrows: [],
  },
  avar_hinkal: {
    image: '/images/food/hinkal-full.png',
    arrows: [],
  },
  kurze_meat: {
    image: '/images/food/curze-full.png',
    arrows: [],
  },
  chepalgash_cottage_cheese: {
    image: '/images/food/chudu-full.png',
    arrows: createChuduArrows('творог и зелень'),
  },
  kebab: {
    image: '/images/food/kebab-full.png',
    arrows: [],
  },
  hinkal: {
    image: '/images/food/hinkal-full.png',
    arrows: [
      {
        id: 'arrowCheese',
        label: 'сыр',
        className: 'pizza-arrowCheese',
        arrowComponent: 'ArrowFromCenterToTopRight',
        animation: {
          initial: { y: -100, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          exit: { y: -100, opacity: 0 },
          duration: 1.0,
        },
      },
    ],
  },
  chudu_with_potato: {
    image: '/images/food/chudu-full.png',
    arrows: createChuduArrows('картофель'),
  },
  chepalgash: {
    image: '/images/food/chudu-full.png',
    arrows: createChuduArrows('творог'),
  },
  urbech: {
    image: '/images/food/urbech-full.png',
    arrows: [],
  },
  kurze: {
    image: '/images/food/kurze-full.png',
    arrows: [],
  },
  lak_pie: {
    image: '/images/food/lak-pie-full.png',
    arrows: [],
  },
  kurut_soup: {
    image: '/images/food/kurut-soup-full.png',
    arrows: [],
  },
};

const defaultDishMedia: DishMedia = {
  image: '',
  arrows: [],
};

export const resolveDishMedia = (dishId: string): DishMedia => {
  return dishMediaMap[dishId] ?? defaultDishMedia;
};

export const enrichDishWithMedia = <
  T extends { id: string; imageUrl?: string | null },
>(
  dish: T,
) => {
  const defaultMedia = resolveDishMedia(dish.id);
  const media = dish.imageUrl
    ? { ...defaultMedia, image: dish.imageUrl }
    : defaultMedia;

  return {
    ...dish,
    img: media.image,
    media,
    imageVariants: getRecipeImageVariants(dish.imageUrl),
  };
};
