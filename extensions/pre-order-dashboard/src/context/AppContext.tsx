import { type PropsWithChildren, createContext } from 'react';

import type { AppSettings, PreorderWindow } from '../types/app';
import { allUnique } from '../lib/utils';
import { Alert } from '../components/Alert';

type AppContextType = {
  settings: AppSettings;
  orderWindows: PreorderWindow[];
};

const AppContext = createContext<AppContextType | undefined>(undefined);

type AppProviderProps = {
  settings: AppSettings;
};

const AppProvider = ({
  settings,
  children,
}: PropsWithChildren<AppProviderProps>) => {
  const formatDateLabel = (date: string): string => {
    const parsedDate = new Date(date);
    const locale = `${window.Shopify.locale}-${window.Shopify.country}`;
    const dateOptions: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: '2-digit',
    };
    return parsedDate.toLocaleDateString(locale, dateOptions);
  };

  const orderWindows = Object.values(settings.preorderWindowConfiguration).map(
    (window) => {
      return {
        ...window,
        startDateLabel: formatDateLabel(window.startDate),
        endDateLabel: formatDateLabel(window.endDate),
      };
    },
  );

  const windowLabels = orderWindows.map((window) => window.label);
  const labelsValid = allUnique<(typeof windowLabels)[0]>(windowLabels);
  if (!labelsValid) {
    return (
      <Alert>
        Preorder window labels must be unique. Please check configuration
        settings.
      </Alert>
    );
  }

  if (!settings.productModelYear) {
    return (
      <Alert>
        Product model year is not set. Please check configuration settings.
      </Alert>
    );
  }

  return <AppContext value={{ settings, orderWindows }}>{children}</AppContext>;
};

export { AppContext, AppProvider };
