import { type PropsWithChildren, createContext } from 'react';

import type { AppSettings } from '../types/app';
import { orderWindowLabels } from '../lib/constants';

type AppContextType = {
  settings: AppSettings;
  orderWindows: {
    start: string | null;
    end: string | null;
    startLabel: string;
    endLabel: string;
    windowLabel: (typeof orderWindowLabels)[number];
    isValidConfig: boolean;
  }[];
};

const AppContext = createContext<AppContextType | undefined>(undefined);

type AppProviderProps = {
  settings: AppSettings;
};

const AppProvider = ({
  settings,
  children,
}: PropsWithChildren<AppProviderProps>) => {
  const locale = `${window.Shopify.locale}-${window.Shopify.country}`;
  const dateOptions: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: '2-digit',
  };

  const orderWindows = Object.values(settings.dates).map(
    ({ start, end }, index) => {
      const windowLabel = orderWindowLabels[index];
      return {
        start: start ? start.toISOString().substring(0, 10) : null,
        end: end ? end.toISOString().substring(0, 10) : null,
        startLabel: start
          ? start.toLocaleDateString(locale, dateOptions)
          : 'N/A',
        endLabel: end ? end.toLocaleDateString(locale, dateOptions) : 'N/A',
        windowLabel,
        isValidConfig: start !== null && end !== null,
      };
    },
  );

  return <AppContext value={{ settings, orderWindows }}>{children}</AppContext>;
};

export { AppContext, AppProvider };
