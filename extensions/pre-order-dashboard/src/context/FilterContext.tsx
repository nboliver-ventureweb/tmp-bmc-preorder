import { type PropsWithChildren, createContext, useState } from 'react';

import type { FilterValue } from '../types/storefront';

type FilterContextType = {
  appliedFilters: FilterValue[];
  setAppliedFilters: (filters: FilterValue[]) => void;
  toggleFilter: (filter: FilterValue) => void;
  sortKey: string;
  setSortKey: (key: string) => void;
};

// TODO: probably add initial filter value ie. from URL params
type FilterProviderProps = object;

const FilterContext = createContext<FilterContextType | undefined>(undefined);

const FilterProvider = ({
  children,
}: PropsWithChildren<FilterProviderProps>) => {
  const [appliedFilters, setAppliedFilters] = useState<FilterValue[]>([]);
  const [sortKey, setSortKey] = useState<string>('COLLECTION_DEFAULT');

  const toggleFilter = (filter: FilterValue) => {
    setAppliedFilters((prev) =>
      prev.some((prevFilter) => prevFilter.id === filter.id)
        ? prev.filter((prevFilter) => prevFilter.id !== filter.id)
        : [...prev, filter],
    );
  };

  return (
    <FilterContext
      value={{
        appliedFilters,
        setAppliedFilters,
        toggleFilter,
        sortKey,
        setSortKey,
      }}
    >
      {children}
    </FilterContext>
  );
};

export { FilterContext, FilterProvider };
