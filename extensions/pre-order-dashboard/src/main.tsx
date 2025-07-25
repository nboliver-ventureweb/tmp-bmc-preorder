import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import type { AppSettings } from './types/app.ts';

let settings;
try {
  settings = JSON.parse(
    document.getElementById('pre-order-dashboard-settings')!.innerHTML,
  );
  const dates: AppSettings['dates'] = {};
  for (const [key, value] of Object.entries(settings.dates || {})) {
    const dateValue = value as unknown as { start: string; end: string };
    const { start, end } = dateValue;
    dates[key] = {
      start: start ? new Date(start) : null,
      end: end ? new Date(end) : null,
    };
  }

  settings.dates = dates;
} catch (error) {
  console.error('Failed to parse settings:', error);
  settings = null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {settings === null ? (
      <div>Failed to parse app settings</div>
    ) : (
      <App settings={settings} />
    )}
  </StrictMode>,
);
