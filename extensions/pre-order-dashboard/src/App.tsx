// import {ShopifyProvider, useShop} from '@shopify/hydrogen-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import { FilterProvider } from './context/FilterContext';
import { Layout } from './components/Layout';
import type { AppSettings } from './types/app';
import './styles/pre-order-dashboard.css';

const queryClient = new QueryClient();

function App({ settings }: AppSettings) {
  return (
    <QueryClientProvider client={queryClient}>
      <FilterProvider>
        <Layout settings={settings} />
      </FilterProvider>
      <ReactQueryDevtools initialIsOpen />
    </QueryClientProvider>
  );
}

export default App;
