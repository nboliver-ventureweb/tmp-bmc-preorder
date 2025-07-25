import { type PropsWithChildren, createContext } from 'react';

import type { AppSettings } from '../types/app';

type AppContextType = {
  settings: AppSettings;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const AppProvider = ({
  settings,
  children,
}: PropsWithChildren<AppContextType>) => {
  return <AppContext value={{ settings }}>{children}</AppContext>;
};

export { AppContext, AppProvider };
