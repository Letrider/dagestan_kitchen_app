import { InputInputEventDetail, IonInputCustomEvent } from "@ionic/core";
import { IonContent, IonInput, IonModal } from "@ionic/react";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import React, { KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { useDishes } from "../../../entities/dish";
import { RECENT_SEARCHES_KEY } from "../../../shared/constants/storage-keys";
import { dishMetadataMap } from "../../../shared/data/dish-metadata";
import { useI18nLanguage } from "../../../shared/hooks/use-i18n-language";
import { useNavigateDish } from "../../../shared/hooks/use-navigate-dish";
import { i18n } from "../../../shared/i18n/i18n";
import { localizeCategoryLabel } from "../../../shared/utils/dish-localization";
import {
  buildSearchResults,
  buildTrendingDishes,
  highlightSearchText,
  normalizeSearchQuery,
  upsertRecentSearches,
} from "../../../shared/utils/search";
import { CircleButton } from "../../UI/CircleButton/CircleButton";
import { CloseIcon } from "../../icons/CloseIcon/CloseIcon";
import { FilterIcon } from "../../icons/FilterIcon/FilterIcon";
import { SearchIcon } from "../../icons/SearchIcon/SearchIcon";
import ms from "./SearchModal.module.scss";

const MAX_RECENT_SEARCHES = 6;

type AdvancedSearchFilters = {
  maxTime?: number;
  mustTry: boolean;
  vegetarianOnly: boolean;
  halalOnly: boolean;
  minRate?: number;
};

type SearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const INITIAL_ADVANCED_FILTERS: AdvancedSearchFilters = {
  maxTime: undefined,
  mustTry: false,
  vegetarianOnly: false,
  halalOnly: false,
  minRate: undefined,
};

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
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

    if (typeof advancedFilters.maxTime === "number") {
      count += 1;
    }

    if (advancedFilters.mustTry) {
      count += 1;
    }

    if (advancedFilters.vegetarianOnly) {
      count += 1;
    }

    if (advancedFilters.halalOnly) {
      count += 1;
    }

    if (typeof advancedFilters.minRate === "number") {
      count += 1;
    }

    return count;
  }, [advancedFilters]);

  const hasActiveAdvancedFilters = activeAdvancedFiltersCount > 0;
  const filteredCountLabel = i18n.searchFilteredCount.replace("{count}", String(filteredProducts.length));

  const results = useMemo(() => {
    return buildSearchResults(filteredProducts, normalizedQuery, 10);
  }, [filteredProducts, normalizedQuery]);

  const trending = useMemo(
    () => buildTrendingDishes(filteredProducts, 5),
    [filteredProducts],
  );

  const keyboardItems = normalizedQuery ? results : trending;

  const toggleBooleanAdvancedFilter = (key: "mustTry" | "vegetarianOnly" | "halalOnly") => {
    setAdvancedFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const selectMaxTime = (maxTime?: number) => {
    setAdvancedFilters((prev) => ({
      ...prev,
      maxTime,
    }));
  };

  const selectMinRate = (minRate?: number) => {
    setAdvancedFilters((prev) => ({
      ...prev,
      minRate,
    }));
  };

  const handleInput = (ev: IonInputCustomEvent<InputInputEventDetail>) => {
    setQuery(ev.detail.value ?? "");
    setActiveIndex(-1);
  };

  const saveRecent = (value: string) => {
    setRecentSearches((prev) => {
      const next = upsertRecentSearches(prev, value, MAX_RECENT_SEARCHES);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleClose = () => {
    onClose();
    setQuery("");
    setActiveIndex(-1);
  };

  const openByDish = (dish: { id: string; name: string; }) => {
    saveRecent(dish.name);
    handleClose();
    openDish(dish.id);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLIonInputElement>) => {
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
  };

  const handleSheetDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 130 || info.velocity.y > 900) {
      handleClose();
    }
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={handleClose} className={ms.modal}>
      <IonContent fullscreen className={ms.modalContent}>
        <motion.div
          className={ms.panel}
          drag="y"
          dragDirectionLock
          dragConstraints={{ top: 0, bottom: 280 }}
          dragElastic={0.1}
          onDragEnd={handleSheetDragEnd}
        >
          <div className={ms.grabber} />

          <header className={ms.hero}>
            <div>
              <p className={ms.eyebrow}>{i18n.searchSubtitle}</p>
              <h2 className={ms.title}>{i18n.searchTitle}</h2>
              <p className={ms.caption}>{filteredCountLabel}</p>
            </div>
            <CircleButton className={ms.closeBtn} onClick={handleClose}>
              <CloseIcon />
            </CircleButton>
          </header>

          <div className={ms.searchRow}>
            <SearchIcon />
            <IonInput
              ref={inputRef}
              type="text"
              placeholder={i18n.placeholder}
              value={query}
              onIonInput={handleInput}
              onKeyDown={handleSearchKeyDown}
              className={ms.input}
            />
            {query && (
              <button className={ms.clear} onClick={() => setQuery("")} type="button" aria-label="clear">
                ✕
              </button>
            )}
            <button
              type="button"
              className={`${ms.filterToggle} ${isAdvancedOpen ? ms.filterToggleActive : ""}`}
              onClick={() => setIsAdvancedOpen((prev) => !prev)}
              aria-label={i18n.routeFilters}
            >
              <FilterIcon />
              {hasActiveAdvancedFilters ? <span>{activeAdvancedFiltersCount}</span> : null}
            </button>
          </div>

          <AnimatePresence>
            {isAdvancedOpen && (
              <motion.section
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={ms.filters}
              >
                <div className={ms.filterHead}>
                  <h3>{i18n.routeFilters}</h3>
                  {hasActiveAdvancedFilters && (
                    <button
                      type="button"
                      className={ms.resetBtn}
                      onClick={() => setAdvancedFilters(INITIAL_ADVANCED_FILTERS)}
                    >
                      {i18n.filterReset}
                    </button>
                  )}
                </div>

                <div className={ms.filterBlock}>
                  <p>{i18n.filterTime}</p>
                  <div className={ms.chips}>
                    <button
                      type="button"
                      className={`${ms.chip} ${typeof advancedFilters.maxTime !== "number" ? ms.chipActive : ""}`}
                      onClick={() => selectMaxTime(undefined)}
                    >
                      {i18n.filterAny}
                    </button>
                    {[30, 45, 60].map((time) => (
                      <button
                        key={time}
                        type="button"
                        className={`${ms.chip} ${advancedFilters.maxTime === time ? ms.chipActive : ""}`}
                        onClick={() => selectMaxTime(time)}
                      >
                        {`≤ ${time} ${i18n.minute}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={ms.filterBlock}>
                  <p>{i18n.filterType}</p>
                  <div className={ms.chips}>
                    <button
                      type="button"
                      className={`${ms.chip} ${advancedFilters.mustTry ? ms.chipActive : ""}`}
                      onClick={() => toggleBooleanAdvancedFilter("mustTry")}
                    >
                      {i18n.filterMustTry}
                    </button>
                    <button
                      type="button"
                      className={`${ms.chip} ${advancedFilters.vegetarianOnly ? ms.chipActive : ""}`}
                      onClick={() => toggleBooleanAdvancedFilter("vegetarianOnly")}
                    >
                      {i18n.filterVegetarian}
                    </button>
                    <button
                      type="button"
                      className={`${ms.chip} ${advancedFilters.halalOnly ? ms.chipActive : ""}`}
                      onClick={() => toggleBooleanAdvancedFilter("halalOnly")}
                    >
                      {i18n.filterHalal}
                    </button>
                  </div>
                </div>

                <div className={ms.filterBlock}>
                  <p>{i18n.filterRate}</p>
                  <div className={ms.chips}>
                    <button
                      type="button"
                      className={`${ms.chip} ${typeof advancedFilters.minRate !== "number" ? ms.chipActive : ""}`}
                      onClick={() => selectMinRate(undefined)}
                    >
                      {i18n.filterAny}
                    </button>
                    {[4, 4.5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        className={`${ms.chip} ${advancedFilters.minRate === rating ? ms.chipActive : ""}`}
                        onClick={() => selectMinRate(rating)}
                      >
                        {`★ ${rating}+`}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <section className={ms.body}>
            <AnimatePresence mode="wait">
              {normalizedQuery ? (
                <motion.div key="search-results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {results.length > 0 ? (
                    <div className={ms.list}>
                      {results.map((dish, index) => (
                        <button
                          key={dish.id}
                          className={`${ms.item} ${activeIndex === index ? ms.itemActive : ""}`}
                          onClick={() => openByDish(dish)}
                          type="button"
                        >
                          <img src={dish.img} alt={dish.name} className={ms.thumb} />
                          <div className={ms.content}>
                            <p className={ms.name}>{highlightSearchText(dish.name, normalizedQuery)}</p>
                            <span className={ms.meta}>{localizeCategoryLabel(dish.categories[0] ?? "")}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className={ms.empty}>{i18n.noResults}</div>
                  )}
                </motion.div>
              ) : (
                <motion.div key="default-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {recentSearches.length > 0 && (
                    <div className={ms.quickBlock}>
                      <h3>{i18n.searchRecent}</h3>
                      <div className={ms.chips}>
                        {recentSearches.map((item) => (
                          <button key={item} className={ms.chip} onClick={() => setQuery(item)} type="button">
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className={ms.quickBlock}>
                    <h3>{i18n.searchTrending}</h3>
                    <div className={ms.list}>
                      {trending.map((dish, index) => (
                        <button
                          key={dish.id}
                          className={`${ms.item} ${activeIndex === index ? ms.itemActive : ""}`}
                          onClick={() => openByDish(dish)}
                          type="button"
                        >
                          <img src={dish.img} alt={dish.name} className={ms.thumb} />
                          <div className={ms.content}>
                            <p className={ms.name}>{dish.name}</p>
                            <span className={ms.meta}>{localizeCategoryLabel(dish.categories[0] ?? "")}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isAdvancedOpen && filteredProducts.length === 0 ? (
              <div className={ms.empty}>{i18n.searchNoFilteredResults}</div>
            ) : null}
          </section>
        </motion.div>
      </IonContent>
    </IonModal>
  );
};
