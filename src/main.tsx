import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import '@fontsource-variable/gabarito';
import '@fontsource-variable/figtree';
import '@fontsource-variable/spline-sans-mono';
import './index.css';

// Register service worker only if not in StackBlitz environment, and only in
// production: in development it serves stale modules from its cache.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.location.hostname.includes('stackblitz')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(error => {
      console.error('Service Worker registration failed:', error);
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);