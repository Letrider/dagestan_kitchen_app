export const LANGUAGE_KEY = 'app_core_language';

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
	readonly imgClass: string;
	readonly info?: string;
	readonly steps: string[];
	readonly ingredients: string[];
	readonly rate: number;
	readonly persons: number;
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
	tags?: string[];
	mustTry?: boolean;
	vegetarianOnly?: boolean;
	halalOnly?: boolean;
};

export type ReactionType = 'like' | 'love' | 'fire';

export type ReactionSummary = Record<string, { like: number; love: number; fire: number; }>;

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
	ingredients: string[];
	rate?: number;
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