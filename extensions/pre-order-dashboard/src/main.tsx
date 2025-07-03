import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

let settings;
try {
  settings = JSON.parse(
    document.getElementById('pre-order-dashboard-settings')!.innerHTML,
  );
} catch (error) {
  console.error('Failed to parse settings:', error);
  settings = {};
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App settings={settings} />
  </StrictMode>,
);
