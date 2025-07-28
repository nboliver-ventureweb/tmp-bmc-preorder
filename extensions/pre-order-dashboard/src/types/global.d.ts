import type { CurrencyCode } from '@shopify/hydrogen-react/storefront-api-types';
import { CountryCode } from '../../../../app/types/storefront.types';

declare global {
  interface Window {
    Shopify: ShopifyGlobal;
  }
}

interface ShopifyGlobal {
  shop: string;
  locale: string;
  currency: Currency;
  country: CountryCode;
  theme: Theme;
  cdnHost: string;
  routes: Routes;
  ce_forms: CeForms;
  captcha: CAPTCHA;
  PaymentButton: PaymentButton;
  analytics: Analytics;
  modules: boolean;
  featureAssets: FeatureAssets;
}

interface PaymentButton {
  isStorefrontPortableWallets: boolean;
}

interface Analytics {
  initialized: boolean;
}

interface Currency {
  active: CurrencyCode;
  rate: string;
}

interface FeatureAssets {
  'shop-js': CAPTCHA;
}

interface Routes {
  root: string;
}

interface Theme {
  name: string;
  id: number;
  schema_name: string;
  schema_version: string;
  theme_store_id: null;
  role: string;
  handle: string;
  style: Style;
}

interface Style {
  id: null;
  handle: null;
}
