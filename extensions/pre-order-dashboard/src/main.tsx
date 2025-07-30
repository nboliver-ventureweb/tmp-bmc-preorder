import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import type { AppSettings } from './types/app.ts';

function parseSettings(): AppSettings | null {
  try {
    const inputSettings = JSON.parse(
      document.getElementById('pre-order-dashboard-settings')!.innerHTML,
    );

    if (!inputSettings || typeof inputSettings !== 'object') {
      throw new Error('Invalid settings format');
    }

    const { preorderWindowConfiguration: liquidConfig } = inputSettings;
    const parsedConfig = liquidConfig.map(
      (window: Record<string, string | number>) => ({
        adminLabel: window.admin_label,
        label: window.label,
        startDate: window.start_date,
        endDate: window.end_date,
        maximumAddToCartQuantity: window.maximum_add_to_cart_quantity,
      }),
    );

    const settings = {
      ...inputSettings,
      preorderWindowConfiguration: parsedConfig,
    };
    return settings;
  } catch (error) {
    console.error('Failed to parse settings:', error);
    return null;
  }
}

const settings = parseSettings();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {settings === null ? (
      <div>Failed to parse app settings</div>
    ) : (
      <App settings={settings} />
    )}
  </StrictMode>,
);
