import { IonContent, IonInput, IonModal } from "@ionic/react";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import React from "react";
import { i18n } from "../../../shared/i18n/i18n";
import { localizeCategoryLabel } from "../../../shared/utils/dish-localization";
import {
  highlightSearchText,
} from "../../../shared/utils/search";
import { INITIAL_ADVANCED_FILTERS, useSearchModal } from "./hooks/useSearchModal";
import { CircleButton } from "../../UI/CircleButton/CircleButton";
import { CloseIcon } from "../../icons/CloseIcon/CloseIcon";
import { FilterIcon } from "../../icons/FilterIcon/FilterIcon";
import { SearchIcon } from "../../icons/SearchIcon/SearchIcon";
import ms from "./SearchModal.module.scss";

type SearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const {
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
  } = useSearchModal(isOpen, onClose);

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
              <button className={ms.clear} onClick={clearQuery} type="button" aria-label="clear">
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
                      onClick={resetAdvancedFilters}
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
