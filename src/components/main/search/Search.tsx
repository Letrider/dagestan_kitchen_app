import { IonInput } from '@ionic/react';
import React from 'react';
import { i18n } from '../../../shared/i18n/i18n';
import { localizeCategoryLabel } from '../../../shared/utils/dish-localization';
import { highlightSearchText } from '../../../shared/utils/search';
import { useSearchBox } from './hooks/useSearchBox';
import { IconButton } from '../../../shared/ui/IconButton';
import { FilterIcon, SearchIcon } from '../../../shared/ui/icons';
import s from './Search.module.scss';

export const Search: React.FC = () => {
  const {
    query,
    setQuery,
    isFocused,
    setIsFocused,
    recentSearches,
    activeIndex,
    inputRef,
    normalizedQuery,
    results,
    trending,
    handleInput,
    openByDish,
    handleSearchKeyDown,
    shouldShowPanel,
    openFilters,
  } = useSearchBox();

  return (
    <div className={s['search']}>
      <div className={s['launcher']} aria-label={i18n.searchOpen}>
        <div className={s['find-left']}>
          <div className={s['search-icon']}>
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
            className={s['search-input']}
          />
        </div>
        <IconButton
          className={s['filter-icon']}
          label={i18n.routeFilters}
          icon={<FilterIcon />}
          onClick={openFilters}
        />
      </div>

      {shouldShowPanel && (
        <div className={s['resultsPanel']}>
          {normalizedQuery ? (
            <div className={s['sectionCard']}>
              <div className={s['sectionTitle']}>{i18n.searchResults}</div>
              {results.length > 0 ? (
                results.map((dish, index) => (
                  <button
                    key={dish.id}
                    className={`${s['result-item']} ${activeIndex === index ? s['result-item--active'] : ''}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => openByDish(dish)}
                    type="button"
                  >
                    <img
                      src={dish.imageVariants?.small ?? dish.img}
                      alt={dish.name}
                      className={s['result-image']}
                    />
                    <div className={s['result-content']}>
                      <div className={s['result-text']}>
                        {highlightSearchText(dish.name, normalizedQuery)}
                      </div>
                      <div className={s['result-meta']}>
                        {localizeCategoryLabel(dish.categories[0] ?? '')}
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className={s['no-results']}>{i18n.noResults}</div>
              )}
            </div>
          ) : (
            <div className={s['sectionCard']}>
              {recentSearches.length > 0 && (
                <>
                  <div className={s['sectionTitle']}>{i18n.searchRecent}</div>
                  <div className={s['chips']}>
                    {recentSearches.map((item) => (
                      <button
                        key={item}
                        className={s['chip']}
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

              <div className={s['sectionTitle']}>{i18n.searchTrending}</div>
              <div className={s['suggestions-list']}>
                {trending.slice(0, 4).map((dish, index) => (
                  <button
                    key={dish.id}
                    className={`${s['suggestion-card']} ${activeIndex === index ? s['suggestion-card--active'] : ''}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => openByDish(dish)}
                    type="button"
                  >
                    <img
                      src={dish.imageVariants?.small ?? dish.img}
                      alt=""
                      className={s['suggestion-image']}
                    />
                    <span className={s['suggestion-content']}>
                      <span className={s['suggestion-name']}>{dish.name}</span>
                      <span className={s['suggestion-category']}>
                        {localizeCategoryLabel(dish.categories[0] ?? '')}
                      </span>
                      <span
                        className={s['suggestion-meta']}
                      >{`${dish.time ?? '—'} ${i18n.minute}`}</span>
                    </span>
                    <span
                      className={s['suggestion-rating']}
                    >{`★ ${dish.rate ?? '—'}`}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
