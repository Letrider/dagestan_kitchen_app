import { InputInputEventDetail, IonInputCustomEvent } from "@ionic/core";
import { KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PanInfo } from "framer-motion";
import { useDishes } from "../../../../entities/dish";
import { RECENT_SEARCHES_KEY } from "../../../../shared/constants/storage-keys";
import { dishMetadataMap } from "../../../../shared/data/dish-metadata";
import { useI18nLanguage } from "../../../../shared/hooks/use-i18n-language";
import { useNavigateDish } from "../../../../shared/hooks/use-navigate-dish";
import {
	buildSearchResults,
	buildTrendingDishes,
	normalizeSearchQuery,
	upsertRecentSearches,
} from "../../../../shared/utils/search";
import { i18n } from "../../../../shared/i18n/i18n";

const MAX_RECENT_SEARCHES = 6;

export type AdvancedSearchFilters = {
	maxTime?: number;
	mustTry: boolean;
	vegetarianOnly: boolean;
	halalOnly: boolean;
	minRate?: number;
};

export const INITIAL_ADVANCED_FILTERS: AdvancedSearchFilters = {
	maxTime: undefined,
	mustTry: false,
	vegetarianOnly: false,
	halalOnly: false,
	minRate: undefined,
};

export const useSearchModal = (isOpen: boolean, onClose: () => void) => {
	useI18nLanguage();
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [recentSearches, setRecentSearches] = useState<string[]>([]);
	const [activeIndex, setActiveIndex] = useState(-1);
	const [advancedFilters, setAdvancedFilters] = useState<AdvancedSearchFilters>(INITIAL_ADVANCED_FILTERS);
	const inputRef = useRef<HTMLIonInputElement | null>(null);
	const { openDish } = useNavigateDish();
	const { dishes: productList } = useDishes();

	const normalizedQuery = normalizeSearchQuery(query);

	useEffect(() => {
		const raw = localStorage.getItem(RECENT_SEARCHES_KEY);

		if (!raw) {
			return;
		}

		try {
			setRecentSearches(JSON.parse(raw));
		} catch {
			setRecentSearches([]);
		}
	}, []);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		const timeout = window.setTimeout(() => {
			inputRef.current?.setFocus();
		}, 120);

		return () => window.clearTimeout(timeout);
	}, [isOpen]);

	useEffect(() => {
		setActiveIndex(-1);
	}, [normalizedQuery, isOpen]);

	const filteredProducts = useMemo(() => {
		return productList.filter((dish) => {
			if (typeof advancedFilters.maxTime === "number" && (dish.time ?? 0) > advancedFilters.maxTime) {
				return false;
			}

			if (typeof advancedFilters.minRate === "number" && (dish.rate ?? 0) < advancedFilters.minRate) {
				return false;
			}

			const metadata = dishMetadataMap[dish.id];
			const isMustTry = metadata?.isMustTry ?? false;
			const isVegetarian = metadata?.isVegetarian ?? false;
			const isHalalFriendly = metadata?.isHalalFriendly ?? true;

			if (advancedFilters.mustTry && !isMustTry) {
				return false;
			}

			if (advancedFilters.vegetarianOnly && !isVegetarian) {
				return false;
			}

			if (advancedFilters.halalOnly && !isHalalFriendly) {
				return false;
			}

			return true;
		});
	}, [advancedFilters, productList]);

	const activeAdvancedFiltersCount = useMemo(() => {
		let count = 0;

		if (typeof advancedFilters.maxTime === "number") count += 1;
		if (advancedFilters.mustTry) count += 1;
		if (advancedFilters.vegetarianOnly) count += 1;
		if (advancedFilters.halalOnly) count += 1;
		if (typeof advancedFilters.minRate === "number") count += 1;

		return count;
	}, [advancedFilters]);

	const hasActiveAdvancedFilters = activeAdvancedFiltersCount > 0;
	const filteredCountLabel = i18n.searchFilteredCount.replace("{count}", String(filteredProducts.length));
	const results = useMemo(() => buildSearchResults(filteredProducts, normalizedQuery, 10), [filteredProducts, normalizedQuery]);
	const trending = useMemo(() => buildTrendingDishes(filteredProducts, 5), [filteredProducts]);
	const keyboardItems = normalizedQuery ? results : trending;

	const toggleBooleanAdvancedFilter = useCallback((key: "mustTry" | "vegetarianOnly" | "halalOnly") => {
		setAdvancedFilters((prev) => ({
			...prev,
			[key]: !prev[key],
		}));
	}, []);

	const selectMaxTime = useCallback((maxTime?: number) => {
		setAdvancedFilters((prev) => ({
			...prev,
			maxTime,
		}));
	}, []);

	const selectMinRate = useCallback((minRate?: number) => {
		setAdvancedFilters((prev) => ({
			...prev,
			minRate,
		}));
	}, []);

	const resetAdvancedFilters = useCallback(() => {
		setAdvancedFilters(INITIAL_ADVANCED_FILTERS);
	}, []);

	const handleInput = useCallback((ev: IonInputCustomEvent<InputInputEventDetail>) => {
		setQuery(ev.detail.value ?? "");
		setActiveIndex(-1);
	}, []);

	const clearQuery = useCallback(() => {
		setQuery("");
	}, []);

	const saveRecent = useCallback((value: string) => {
		setRecentSearches((prev) => {
			const next = upsertRecentSearches(prev, value, MAX_RECENT_SEARCHES);
			localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
			return next;
		});
	}, []);

	const handleClose = useCallback(() => {
		onClose();
		setQuery("");
		setActiveIndex(-1);
	}, [onClose]);

	const openByDish = useCallback((dish: { id: string; name: string }) => {
		saveRecent(dish.name);
		handleClose();
		openDish(dish.id);
	}, [handleClose, openDish, saveRecent]);

	const handleSearchKeyDown = useCallback((event: KeyboardEvent<HTMLIonInputElement>) => {
		if (!keyboardItems.length) {
			if (event.key === "Escape") {
				handleClose();
			}

			return;
		}

		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActiveIndex((prev) => (prev + 1) % keyboardItems.length);
			return;
		}

		if (event.key === "ArrowUp") {
			event.preventDefault();
			setActiveIndex((prev) => (prev <= 0 ? keyboardItems.length - 1 : prev - 1));
			return;
		}

		if (event.key === "Enter") {
			event.preventDefault();
			const selectedDish = keyboardItems[activeIndex] ?? keyboardItems[0];

			if (selectedDish) {
				openByDish(selectedDish);
			}

			return;
		}

		if (event.key === "Escape") {
			handleClose();
		}
	}, [activeIndex, handleClose, keyboardItems, openByDish]);

	const handleSheetDragEnd = useCallback((_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
		if (info.offset.y > 130 || info.velocity.y > 900) {
			handleClose();
		}
	}, [handleClose]);

	return {
		isAdvancedOpen,
		setIsAdvancedOpen,
		query,
		setQuery,
		recentSearches,
		activeIndex,
		inputRef,
		advancedFilters,
		normalizedQuery,
		filteredProducts,
		activeAdvancedFiltersCount,
		hasActiveAdvancedFilters,
		filteredCountLabel,
		results,
		trending,
		toggleBooleanAdvancedFilter,
		selectMaxTime,
		selectMinRate,
		resetAdvancedFilters,
		handleInput,
		clearQuery,
		handleClose,
		openByDish,
		handleSearchKeyDown,
		handleSheetDragEnd,
	};
};
