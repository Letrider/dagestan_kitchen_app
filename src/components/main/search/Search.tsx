import { InputInputEventDetail, IonInputCustomEvent } from "@ionic/core";
import { IonInput } from "@ionic/react";
import React, { KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { useHistory } from "react-router-dom";
import { useDishes } from "../../../entities/dish";
import { RECENT_SEARCHES_KEY } from "../../../shared/constants/storage-keys";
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
import { FilterIcon } from "../../icons/FilterIcon/FilterIcon";
import { SearchIcon } from "../../icons/SearchIcon/SearchIcon";
import s from "./Search.module.scss";

const MAX_RECENT_SEARCHES = 6;

export const Search: React.FC = () => {
  useI18nLanguage();
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLIonInputElement | null>(null);
  const { openDish } = useNavigateDish();
  const history = useHistory();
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

  const results = useMemo(() => {
    return buildSearchResults(productList, normalizedQuery, 10);
  }, [productList, normalizedQuery]);

  const trending = useMemo(
    () => buildTrendingDishes(productList, 5),
    [productList],
  );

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
    setIsFocused(false);
    setQuery("");
    setActiveIndex(-1);
    openDish(dish.id);
  };

  const keyboardItems = normalizedQuery ? results : trending;

  useEffect(() => {
    setActiveIndex(-1);
  }, [normalizedQuery, isFocused]);

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLIonInputElement>) => {
    if (!keyboardItems.length) {
      if (event.key === "Escape") {
        setIsFocused(false);
        inputRef.current?.blur();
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
      setIsFocused(false);
      inputRef.current?.blur();
    }
  };

  const shouldShowPanel = isFocused || normalizedQuery.length > 0;

  return (
    <div className={s["search"]}>
      <div className={s["launcher"]} aria-label={i18n.searchOpen}>
        <div className={s["find-left"]}>
          <div className={s["search-icon"]}>
            <SearchIcon />
          </div>
          <IonInput
            ref={inputRef}
            type="text"
            placeholder={i18n.placeholder}
            value={query}
            onIonInput={handleInput}
            onKeyDown={handleSearchKeyDown}
            onIonFocus={() => setIsFocused(true)}
            onIonBlur={() => {
              window.setTimeout(() => {
                setIsFocused(false);
              }, 120);
            }}
            className={s["search-input"]}
          />
          {query && (
            <button className={s["clear-btn"]} onClick={() => setQuery("")} type="button" aria-label={i18n.filterReset}>
              ✕
            </button>
          )}
        </div>
        <button
          type="button"
          className={s["filter-icon"]}
          onClick={() => history.push("/filters")}
          aria-label={i18n.routeFilters}
        >
          <FilterIcon />
        </button>
      </div>

      {shouldShowPanel && (
        <div className={s["resultsPanel"]}>
          {normalizedQuery ? (
            <div className={s["sectionCard"]}>
              <div className={s["sectionTitle"]}>{i18n.searchResults}</div>
              {results.length > 0 ? (
                results.map((dish, index) => (
                  <button
                    key={dish.id}
                    className={`${s["result-item"]} ${activeIndex === index ? s["result-item--active"] : ""}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => openByDish(dish)}
                    type="button"
                  >
                    <img src={dish.img} alt={dish.name} className={s["result-image"]} />
                    <div className={s["result-content"]}>
                      <div className={s["result-text"]}>{highlightSearchText(dish.name, normalizedQuery)}</div>
                      <div className={s["result-meta"]}>{localizeCategoryLabel(dish.categories[0] ?? "")}</div>
                    </div>
                  </button>
                ))
              ) : (
                <div className={s["no-results"]}>{i18n.noResults}</div>
              )}
            </div>
          ) : (
            <div className={s["sectionCard"]}>
              {recentSearches.length > 0 && (
                <>
                  <div className={s["sectionTitle"]}>{i18n.searchRecent}</div>
                  <div className={s["chips"]}>
                    {recentSearches.map((item) => (
                      <button
                        key={item}
                        className={s["chip"]}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => setQuery(item)}
                        type="button"
                      >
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
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => openByDish(dish)}
                  type="button"
                >
                  <img src={dish.img} alt={dish.name} className={s["result-image"]} />
                  <div className={s["result-content"]}>
                    <div className={s["result-text"]}>{dish.name}</div>
                    <div className={s["result-meta"]}>{localizeCategoryLabel(dish.categories[0] ?? "")}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
