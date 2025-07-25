// import {ShopifyProvider, useShop} from '@shopify/hydrogen-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import { FilterProvider } from './context/FilterContext';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import type { AppSettings } from './types/app';
import './styles/pre-order-dashboard.css';

const queryClient = new QueryClient();

type AppProps = {
  settings: AppSettings;
};

function App({ settings }: AppProps) {
  return (
    <AppProvider settings={settings}>
      <QueryClientProvider client={queryClient}>
        <FilterProvider>
          <Layout />
        </FilterProvider>
        <ReactQueryDevtools initialIsOpen />
      </QueryClientProvider>
    </AppProvider>
  );
}

export default App;
