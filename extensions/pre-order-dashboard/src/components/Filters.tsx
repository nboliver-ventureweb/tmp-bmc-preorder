import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { useIsMutating } from '@tanstack/react-query';

import type { Filter } from '../types/storefront';
import { FilterGroup } from './FilterGroup';
import { LoadingSpinner } from './LoadingSpinner';
import { useFilters } from '../hooks/useFilters';
import { DRAFT_ORDERS_QUERY_KEY } from '../lib/constants';

interface FiltersProps {
  isLoading: boolean;
  availableFilters: Filter[];
}

export function Filters({ isLoading, availableFilters }: FiltersProps) {
  const isMutating = useIsMutating({
    mutationKey: [DRAFT_ORDERS_QUERY_KEY],
  });
  const isSaving = isMutating > 0;
  const { appliedFilters, toggleFilter, setSortKey } = useFilters();
  const [isOpen, setIsOpen] = useState(false);
  const toggleFilterDrawer = () => {
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('js-drawer-open', isOpen);
    document.documentElement.classList.toggle('lock-scroll', isOpen);
  }, [isOpen]);

  return (
    <div>
      <div className="collection-filter flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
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
            Filter {appliedFilters.length > 0 && `(${appliedFilters.length})`}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            form="PreOrderForm"
            className="btn btn--tertiary relative"
            disabled={isSaving}
          >
            Save for Later
            <LoadingSpinner
              isLoading={isSaving}
              className="inline-flex items-center justify-center absolute inset-0"
            />
          </button>
          <button type="submit" form="PreOrderForm" className="btn">
            <span className="text-white">Submit</span>
          </button>
        </div>
      </div>

      <div id="CollectionSidebar">
        <div
          id="FilterDrawer"
          className={clsx('drawer drawer--left block!', {
            'drawer--is-open': isOpen,
          })}
          tabIndex={-1}
        >
          <div className="drawer__contents">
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
              <form className="filter-sort-form">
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
              </form>
            </div>
            <div className="drawer__fixed-header">
              <div className="drawer__header appear-animation appear-delay-2">
                <div className="h2 drawer__title">Filter</div>
              </div>
            </div>
            <div className="drawer__scrollable appear-animation appear-delay-3">
              <ul className="no-bullets tag-list tag-list--active-tags">
                {appliedFilters.map((filter) => {
                  return (
                    <li className="tag tag--remove" key={filter.id}>
                      <button
                        type="button"
                        className="btn btn--small btn--no-animate btn--full text-left"
                        onClick={() => toggleFilter(filter)}
                      >
                        {filter.label}
                      </button>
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
                  );
                })}
              </ul>

              <form className="filter-form filter-form--with-sort">
                {availableFilters
                  .filter((filter) => filter.type !== 'PRICE_RANGE')
                  .map((filter) => (
                    <FilterGroup
                      key={filter.id}
                      filter={filter}
                      isPanelOpen={isOpen}
                    />
                  ))}
              </form>
            </div>

            <div className="drawer__fixed-footer">
              <div className="drawer__footer appear-animation appear-delay-3">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => setIsOpen(false)}
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* z-index 27 is one above the theme's backdrop (main::after) */}
      {isOpen && (
        <div
          className="z-[27] fixed inset-0 cursor-pointer flex items-center justify-center"
          onClick={() => setIsOpen(false)}
        >
          <LoadingSpinner isLoading={isLoading} />
        </div>
      )}
    </div>
  );
}
