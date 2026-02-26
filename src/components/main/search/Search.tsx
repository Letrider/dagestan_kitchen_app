import { InputInputEventDetail, IonInputCustomEvent } from "@ionic/core";
import { IonContent, IonInput, IonModal } from "@ionic/react";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import React, { KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { RECENT_SEARCHES_KEY } from "../../../shared/constants/storage-keys";
import { dishMetadataMap } from "../../../shared/data/dish-metadata";
import { productsByLang } from "../../../shared/data/products";
import { useNavigateDish } from "../../../shared/hooks/use-navigate-dish";
import { i18n } from "../../../shared/i18n/i18n";
import { DishType } from "../../../shared/types";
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
import s from "./Search.module.scss";

const MAX_RECENT_SEARCHES = 6;

type AdvancedSearchFilters = {
  maxTime?: number;
  mustTry: boolean;
  vegetarianOnly: boolean;
  halalOnly: boolean;
  minRate?: number;
};

const INITIAL_ADVANCED_FILTERS: AdvancedSearchFilters = {
  maxTime: undefined,
  mustTry: false,
  vegetarianOnly: false,
  halalOnly: false,
  minRate: undefined,
};

export const Search: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedSearchFilters>(INITIAL_ADVANCED_FILTERS);
  const inputRef = useRef<HTMLIonInputElement | null>(null);
  const { openDish } = useNavigateDish();

  const lang = (i18n.getLanguage() as "ru" | "en" | "fr") || "en";
  const productList = productsByLang[lang] as DishType[];
  const normalizedQuery = normalizeSearchQuery(query);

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

  const results = useMemo(() => {
    return buildSearchResults(filteredProducts, normalizedQuery, 10);
  }, [filteredProducts, normalizedQuery]);

  const trending = useMemo(
    () => buildTrendingDishes(filteredProducts, 5),
    [filteredProducts],
  );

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

  const openByDish = (dish: { id: string; name: string; }) => {
    saveRecent(dish.name);
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
    openDish(dish.id);
  };

  const keyboardItems = normalizedQuery ? results : trending;

  useEffect(() => {
    setActiveIndex(-1);
  }, [normalizedQuery, isOpen]);

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLIonInputElement>) => {
    if (!keyboardItems.length) {
      if (event.key === "Escape") {
        setIsOpen(false);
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
      setIsOpen(false);
    }
  };

  const handleSheetDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 130 || info.velocity.y > 900) {
      setIsOpen(false);
    }
  };

  return (
    <>
      <button className={s["launcher"]} onClick={() => setIsOpen(true)} aria-label={i18n.searchOpen}>
        <div className={s["find-left"]}>
          <div className={s["search-icon"]}>
            <SearchIcon />
          </div>
          <span className={s["placeholder"]}>{i18n.placeholder}</span>
        </div>
        <div
          className={s["filter-icon"]}
          role="button"
          tabIndex={0}
          onClick={(event) => {
            event.stopPropagation();
            setIsOpen(true);
            setIsAdvancedOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              setIsOpen(true);
              setIsAdvancedOpen(true);
            }
          }}
          aria-label={i18n.routeFilters}
        >
          <FilterIcon />
        </div>
      </button>

      <IonModal isOpen={isOpen} onDidDismiss={() => setIsOpen(false)} className={s["searchModal"]}>
        <IonContent fullscreen>
          <motion.div
            className={s["sheet"]}
            drag="y"
            dragDirectionLock
            dragConstraints={{ top: 0, bottom: 260 }}
            dragElastic={0.12}
            onDragEnd={handleSheetDragEnd}
          >
            <div className={s["sheetGrabber"]} />
            <div className={s["sheetHeader"]}>
              <CircleButton className={s["modalCloseBtn"]} onClick={() => setIsOpen(false)}>
                <CloseIcon />
              </CircleButton>
              <div>
                <h2 className={s["sheetTitle"]}>{i18n.searchTitle}</h2>
                <p className={s["sheetSubtitle"]}>{i18n.searchSubtitle}</p>
              </div>
            </div>

            <div className={s["sheetInput"]}>
              <SearchIcon />
              <IonInput
                ref={inputRef}
                type="text"
                placeholder={i18n.placeholder}
                value={query}
                onIonInput={handleInput}
                onKeyDown={handleSearchKeyDown}
                className={s["search-input"]}
              />
              {query && (
                <button className={s["clear-btn"]} onClick={() => setQuery("")} type="button">
                  ✕
                </button>
              )}
            </div>

            <div className={s["advancedBar"]}>
              <button
                type="button"
                className={s["advancedToggle"]}
                onClick={() => setIsAdvancedOpen((prev) => !prev)}
              >
                {i18n.routeFilters}
                {hasActiveAdvancedFilters ? ` (${activeAdvancedFiltersCount})` : ""}
              </button>
              {hasActiveAdvancedFilters && (
                <button
                  type="button"
                  className={s["advancedReset"]}
                  onClick={() => setAdvancedFilters(INITIAL_ADVANCED_FILTERS)}
                >
                  {i18n.filterReset}
                </button>
              )}
            </div>

            <div className={s["advancedMeta"]}>
              <div className={s["advancedMetaItem"]}>{filteredCountLabel}</div>
              {hasActiveAdvancedFilters && (
                <div className={s["advancedMetaItem"]}>{i18n.searchFiltersApplied}</div>
              )}
            </div>

            {isAdvancedOpen && (
              <div className={`${s["sectionCard"]} ${s["advancedCard"]}`}>
                <div className={s["sectionTitle"]}>{i18n.routeFilters}</div>

                <div className={s["filterGroup"]}>
                  <div className={s["filterGroupTitle"]}>{i18n.filterTime}</div>
                  <div className={s["chips"]}>
                    <button
                      type="button"
                      className={`${s["chip"]} ${typeof advancedFilters.maxTime !== "number" ? s["chip--active"] : ""}`}
                      onClick={() => selectMaxTime(undefined)}
                    >
                      {i18n.filterAny}
                    </button>
                    {[30, 45, 60].map((time) => (
                      <button
                        key={time}
                        type="button"
                        className={`${s["chip"]} ${advancedFilters.maxTime === time ? s["chip--active"] : ""}`}
                        onClick={() => selectMaxTime(time)}
                      >
                        {`≤ ${time} ${i18n.minute}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={s["filterGroup"]}>
                  <div className={s["filterGroupTitle"]}>{i18n.filterType}</div>
                  <div className={s["chips"]}>
                    <button
                      type="button"
                      className={`${s["chip"]} ${advancedFilters.mustTry ? s["chip--active"] : ""}`}
                      onClick={() => toggleBooleanAdvancedFilter("mustTry")}
                    >
                      {i18n.filterMustTry}
                    </button>
                    <button
                      type="button"
                      className={`${s["chip"]} ${advancedFilters.vegetarianOnly ? s["chip--active"] : ""}`}
                      onClick={() => toggleBooleanAdvancedFilter("vegetarianOnly")}
                    >
                      {i18n.filterVegetarian}
                    </button>
                    <button
                      type="button"
                      className={`${s["chip"]} ${advancedFilters.halalOnly ? s["chip--active"] : ""}`}
                      onClick={() => toggleBooleanAdvancedFilter("halalOnly")}
                    >
                      {i18n.filterHalal}
                    </button>
                  </div>
                </div>

                <div className={s["filterGroup"]}>
                  <div className={s["filterGroupTitle"]}>{i18n.filterRate}</div>
                  <div className={s["chips"]}>
                    <button
                      type="button"
                      className={`${s["chip"]} ${typeof advancedFilters.minRate !== "number" ? s["chip--active"] : ""}`}
                      onClick={() => selectMinRate(undefined)}
                    >
                      {i18n.filterAny}
                    </button>
                    {[4, 4.5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        className={`${s["chip"]} ${advancedFilters.minRate === rating ? s["chip--active"] : ""}`}
                        onClick={() => selectMinRate(rating)}
                      >
                        {`★ ${rating}+`}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredProducts.length === 0 && (
                  <div className={s["no-results"]}>{i18n.searchNoFilteredResults}</div>
                )}
              </div>
            )}

            <div className={s["sheetBody"]}>
              <AnimatePresence mode="wait">
                {normalizedQuery ? (
                  <motion.div key="results" className={s["sectionCard"]} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className={s["sectionTitle"]}>{i18n.searchResults}</div>
                    {results.length > 0 ? (
                      results.map((dish, index) => (
                        <motion.button
                          key={dish.id}
                          className={`${s["result-item"]} ${activeIndex === index ? s["result-item--active"] : ""}`}
                          onClick={() => openByDish(dish)}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.18, delay: index * 0.02 }}
                        >
                          <img src={dish.img} alt={dish.name} className={s["result-image"]} />
                          <div className={s["result-content"]}>
                            <div className={s["result-text"]}>{highlightSearchText(dish.name, normalizedQuery)}</div>
                            <div className={s["result-meta"]}>{dish.categories[0] ?? ""}</div>
                          </div>
                        </motion.button>
                      ))
                    ) : (
                      <div className={s["no-results"]}>{i18n.noResults}</div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div key="suggestions" className={s["sectionCard"]} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {recentSearches.length > 0 && (
                      <>
                        <div className={s["sectionTitle"]}>{i18n.searchRecent}</div>
                        <div className={s["chips"]}>
                          {recentSearches.map((item) => (
                            <button key={item} className={s["chip"]} onClick={() => setQuery(item)} type="button">
                              {item}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    <div className={s["sectionTitle"]}>{i18n.searchTrending}</div>
                    {trending.map((dish, index) => (
                      <button
                        key={dish.id}
                        className={`${s["result-item"]} ${activeIndex === index ? s["result-item--active"] : ""}`}
                        onClick={() => openByDish(dish)}
                        type="button"
                      >
                        <img src={dish.img} alt={dish.name} className={s["result-image"]} />
                        <div className={s["result-content"]}>
                          <div className={s["result-text"]}>{dish.name}</div>
                          <div className={s["result-meta"]}>{dish.categories[0] ?? ""}</div>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </IonContent>
      </IonModal>
    </>
  );
};
