import { useState } from 'react';
import clsx from 'clsx';
import type { Filter } from '../types/storefront';
import type {
  ProductFilter,
  ProductCollectionSortKeys,
} from '@shopify/hydrogen-react/storefront-api-types';
import { FilterGroup } from './FilterGroup';
import { LoadingSpinner } from './LoadingSpinner';

interface FiltersProps {
  isLoading: boolean;
  setSortKey: (key: ProductCollectionSortKeys) => void;
  availableFilters: Filter[];
  appliedFilters: ProductFilter[];
  setAppliedFilters: (filters: ProductFilter[]) => void;
}

export function Filters({
  isLoading,
  setSortKey,
  availableFilters,
  appliedFilters,
  setAppliedFilters,
}: FiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleFilterDrawer = () => {
    setIsOpen((prev) => !prev);
  };

  function handleSortFilter(
    event: React.FormEvent<
      HTMLFormElement | HTMLInputElement | HTMLSelectElement
    >,
  ) {
    event.preventDefault();

    let form;

    if (event.target instanceof HTMLFormElement) {
      form = event.target;
    } else if (event.target instanceof Element) {
      form = event.target.closest('form');
    }

    if (!form) {
      console.error('Filter form not found');
      return;
    }

    const formData = new FormData(form);
    const newlyAppliedFilters = [];

    for (const [key, serializedValue] of formData.entries()) {
      if (key === 'sort_by') {
        setSortKey(serializedValue as ProductCollectionSortKeys);
      } else {
        // console.log(serializedValue);
        // const value = JSON.parse(serializedValue as string);
        // console.log(value);
        newlyAppliedFilters.push(serializedValue);
      }
    }

    setAppliedFilters(newlyAppliedFilters);
  }

  return (
    <div className={clsx({ 'js-drawer-open': isOpen })}>
      <div className="collection-filter flex items-center gap-4">
        <button
          type="button"
          className="btn btn--tertiary"
          onClick={toggleFilterDrawer}
          aria-controls="FilterDrawer"
          aria-expanded={isOpen}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            role="presentation"
            className="icon icon-filter"
            viewBox="0 0 64 64"
          >
            <path d="M48 42h10M48 42a5 5 0 1 1-5-5 5 5 0 0 1 5 5zM7 42h31M16 22H6M16 22a5 5 0 1 1 5 5 5 5 0 0 1-5-5zM57 22H26"></path>
          </svg>
          Filter
        </button>

        <LoadingSpinner isLoading={isLoading} />
      </div>

      <div id="CollectionSidebar">
        <div
          id="FilterDrawer"
          className={clsx('drawer drawer--left', {
            'drawer--is-open': isOpen,
          })}
          tabIndex={-1}
        >
          <form
            className="drawer__contents"
            // onChange={handleSortFilter}
          >
            <div className="drawer__fixed-header">
              <div className="drawer__header appear-animation appear-delay-1">
                <div className="h2 drawer__title">Sort</div>
                <div className="drawer__close">
                  <button
                    type="button"
                    className="drawer__close-button js-drawer-close"
                    onClick={toggleFilterDrawer}
                  >
                    <svg
                      aria-hidden="true"
                      focusable="false"
                      role="presentation"
                      className="icon icon-close"
                      viewBox="0 0 64 64"
                    >
                      <path d="M19 17.61l27.12 27.13m0-27.12L19 44.74"></path>
                    </svg>
                    <span className="icon__fallback-text">Close menu</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="drawer__sortable appear-animation appear-delay-2">
              <select
                name="sort_by"
                id="SortBySidebar"
                className="w-full"
                defaultValue={'COLLECTION_DEFAULT'}
                onChange={(event) => setSortKey(event.target.value)}
              >
                <option value="COLLECTION_DEFAULT">Default</option>
                <option value="TITLE">Alphabetically, A-Z</option>
                <option value="TITLE_REVERSE">Alphabetically, Z-A</option>
                <option value="PRICE">Price, low to high</option>
                <option value="PRICE_REVERSE">Price, high to low</option>
              </select>
            </div>
            <div className="drawer__fixed-header">
              <div className="drawer__header appear-animation appear-delay-2">
                <div className="h2 drawer__title">Filter</div>
              </div>
            </div>
            <div className="drawer__scrollable appear-animation appear-delay-3">
              <ul className="no-bullets tag-list tag-list--active-tags">
                <li className="tag tag--remove">
                  <a
                    className="btn btn--small btn--no-animate"
                    href="/collections/road-racing-bikes"
                  >
                    Teammachine ALR
                  </a>
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    role="presentation"
                    className="icon icon-close"
                    viewBox="0 0 64 64"
                  >
                    <path d="M19 17.61l27.12 27.13m0-27.12L19 44.74"></path>
                  </svg>
                </li>
              </ul>

              {availableFilters.map((filter) => (
                <FilterGroup
                  key={filter.id}
                  filter={filter}
                  appliedFilters={appliedFilters}
                  setAppliedFilters={setAppliedFilters}
                />
              ))}
            </div>

            <div className="drawer__fixed-footer">
              <div className="drawer__footer appear-animation appear-delay-3">
                <button
                  type="button"
                  // type="submit"
                  className="btn btn--primary"
                  onClick={() => setIsOpen(false)}
                >
                  Apply
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
