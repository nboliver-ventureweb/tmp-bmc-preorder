import { use } from 'react';
import { FilterContext } from '../context/FilterContext';

export const useFilters = () => {
  const context = use(FilterContext);

  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }

  return context;
};
