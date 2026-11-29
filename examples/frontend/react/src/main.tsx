import '@examples/shared/style.css';
import { imzoOptions } from '@examples/shared/imzo';
import { ImzoProvider } from '@imzokit/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';

const options = await imzoOptions();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    {/* Creates the store, finds E-IMZO on mount, unloads keys on unmount. */}
    <ImzoProvider options={options}>
      <App />
    </ImzoProvider>
  </StrictMode>,
);
