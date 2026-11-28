import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// Dev-only hook for automated visual checks: open with ?debug to drive the rig from the console.
if (location.search.includes('debug')) {
  import('./hooks/useExperience').then(({ rig, useExperience }) => {
    (window as unknown as Record<string, unknown>).__wedding = { rig, useExperience };
  });
}
