// import {ShopifyProvider, useShop} from '@shopify/hydrogen-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './styles/pre-order-dashboard.css';
import { Layout } from './components/Layout';
import type { AppSettings } from './types/app';

const queryClient = new QueryClient();

function App({ settings }: AppSettings) {
  return (
    <QueryClientProvider client={queryClient}>
      <Layout settings={settings} />
    </QueryClientProvider>
  );
}

export default App;
