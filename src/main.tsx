import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
// @ts-expect-error Vite provides CSS module support at build time.
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);