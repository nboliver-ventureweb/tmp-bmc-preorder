// import {ShopifyProvider, useShop} from '@shopify/hydrogen-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import { FilterProvider } from './context/FilterContext';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import type { AppSettings } from './types/app';
import './styles/pre-order-dashboard.css';
import { ToastProvider } from './context/ToastContext';

const queryClient = new QueryClient();

type AppProps = {
  settings: AppSettings;
};

function App({ settings }: AppProps) {
  return (
    <AppProvider settings={settings}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider maxToasts={5}>
          <FilterProvider>
            <Layout />
          </FilterProvider>
        </ToastProvider>
        <ReactQueryDevtools initialIsOpen />
      </QueryClientProvider>
    </AppProvider>
  );
}

export default App;
