import { useState } from 'react';
import clsx from 'clsx';
import type { Filter } from '../types/storefront';
import { FilterGroup } from './FilterGroup';

interface FiltersProps {
  filters: Filter[];
}

export function Filters({ filters, setAppliedFilters }: FiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleFilterDrawer = () => {
    setIsOpen((prev) => !prev);
  };

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.target as HTMLFormElement);
    const appliedFilters = [];
    for (const serializedValue of formData.values()) {
      const value = JSON.parse(serializedValue as string);
      console.log(value);
      appliedFilters.push(value);
    }
    setAppliedFilters(appliedFilters);
  }

  return (
    <div className={clsx({ 'js-drawer-open': isOpen })}>
      <div className="collection-filter">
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
      </div>

      <div id="CollectionSidebar">
        <div
          id="FilterDrawer"
          className={clsx('drawer drawer--left', { 'drawer--is-open': isOpen })}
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
              {/* TODO: Merge <form> elements */}
              <form className="filter-sort-form">
                <select
                  name="sort_by"
                  id="SortBySidebar"
                  data-default-sortby="manual"
                >
                  <option value="manual" selected={true}>
                    Featured
                  </option>
                  <option value="title-ascending">Alphabetically, A-Z</option>
                  <option value="title-descending">Alphabetically, Z-A</option>
                  <option value="price-ascending">Price, low to high</option>
                  <option value="price-descending">Price, high to low</option>
                </select>
              </form>
            </div>
            <div className="drawer__fixed-header">
              <div className="drawer__header appear-animation appear-delay-2">
                <div className="h2 drawer__title">Filter</div>
              </div>
            </div>
            <div className="drawer__scrollable appear-animation appear-delay-3">
              <form
                className="filter-form filter-form--with-sort"
                onSubmit={handleSubmit}
              >
                {filters.map((filter) => (
                  <FilterGroup key={filter.id} filter={filter} />
                ))}

                <button type="submit" className="btn btn--primary">
                  Apply Filters
                </button>
              </form>
            </div>

            <div className="drawer__fixed-footer">
              <div className="drawer__footer appear-animation appear-delay-3">
                <button type="button" className="btn js-drawer-close">
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
