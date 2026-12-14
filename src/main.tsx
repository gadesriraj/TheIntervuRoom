if (!(Promise as any).try) {
  (Promise as any).try = function(fn: Function) {
    return new Promise((resolve) => resolve(fn()));
  };
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
