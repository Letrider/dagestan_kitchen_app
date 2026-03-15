import { DishFilters, DishType } from '../types';

type DishMetadata = {
	region: string;
	tags: string[];
	isMustTry: boolean;
	isHalalFriendly: boolean;
	isVegetarian: boolean;
};

const defaultMetadata: DishMetadata = {
	region: 'Dagestan',
	tags: [],
	isMustTry: false,
	isHalalFriendly: true,
	isVegetarian: false,
};

export const dishMetadataMap: Record<string, DishMetadata> = {
	kebab: {
		region: 'Makhachkala',
		tags: ['meat', 'grill', 'tourist-friendly'],
		isMustTry: true,
		isHalalFriendly: true,
		isVegetarian: false,
	},
	hinkal: {
		region: 'Avar',
		tags: ['traditional', 'broth', 'family-style'],
		isMustTry: true,
		isHalalFriendly: true,
		isVegetarian: false,
	},
	chudu_with_potato: {
		region: 'Dargin',
		tags: ['dough', 'street-food', 'tourist-friendly'],
		isMustTry: true,
		isHalalFriendly: true,
		isVegetarian: false,
	},
	chepalgash: {
		region: 'Mountain villages',
		tags: ['flatbread', 'vegetarian', 'traditional'],
		isMustTry: false,
		isHalalFriendly: true,
		isVegetarian: true,
	},
	urbech: {
		region: 'South Dagestan',
		tags: ['dessert', 'healthy', 'vegan'],
		isMustTry: false,
		isHalalFriendly: true,
		isVegetarian: true,
	},
	kurze: {
		region: 'Kumyk',
		tags: ['dumplings', 'meat', 'traditional'],
		isMustTry: true,
		isHalalFriendly: true,
		isVegetarian: false,
	},
	lak_pie: {
		region: 'Lak',
		tags: ['baking', 'home-style', 'traditional'],
		isMustTry: false,
		isHalalFriendly: true,
		isVegetarian: true,
	},
	kurut_soup: {
		region: 'Mountain villages',
		tags: ['soup', 'traditional', 'comfort-food'],
		isMustTry: false,
		isHalalFriendly: true,
		isVegetarian: false,
	},
};

export const enrichDishWithMetadata = (dish: DishType): DishType => {
	const metadata = dishMetadataMap[dish.id] ?? defaultMetadata;

	return {
		...dish,
		region: metadata.region,
		tags: metadata.tags,
		isMustTry: metadata.isMustTry,
		isHalalFriendly: metadata.isHalalFriendly,
		isVegetarian: metadata.isVegetarian,
	};
};

export const applyDishFilters = (dishes: DishType[], filters?: DishFilters): DishType[] => {
	if (!filters) {
		return dishes;
	}

	const normalizedSearch = filters.search?.trim().toLowerCase();

	return dishes.filter((dish) => {
		if (normalizedSearch && !dish.name.toLowerCase().includes(normalizedSearch)) {
			return false;
		}

		if (typeof filters.maxTime === 'number' && (dish.time ?? 0) > filters.maxTime) {
			return false;
		}

		if (typeof filters.minRate === 'number' && (dish.rate ?? 0) < filters.minRate) {
			return false;
		}

		if (filters.mustTry && !dish.isMustTry) {
			return false;
		}

		if (filters.vegetarianOnly && !dish.isVegetarian) {
			return false;
		}

		if (filters.halalOnly && !dish.isHalalFriendly) {
			return false;
		}

		if (filters.tags?.length) {
			const normalizedTags = filters.tags.map((tag) => tag.toLowerCase());
			const dishTags = (dish.tags ?? []).map((tag) => tag.toLowerCase());
			const hasAllTags = normalizedTags.every((tag) => dishTags.includes(tag));

			if (!hasAllTags) {
				return false;
			}
		}

		return true;
	});
};
