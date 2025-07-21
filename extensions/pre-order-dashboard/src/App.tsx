// import {ShopifyProvider, useShop} from '@shopify/hydrogen-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './styles/pre-order-dashboard.css';
import { Layout } from './components/Layout';
import type { AppSettings } from './types/app';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = new QueryClient();

function App({ settings }: AppSettings) {
  return (
    <QueryClientProvider client={queryClient}>
      <Layout settings={settings} />
      <ReactQueryDevtools initialIsOpen />
    </QueryClientProvider>
  );
}

export default App;
