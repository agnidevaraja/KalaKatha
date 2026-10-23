import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './lib/firebase';
import { Analytics } from '@vercel/analytics/react';
import { SettingsProvider } from './context/SettingsContext.tsx';
import { UserProvider } from './context/UserContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <UserProvider>
        <App />
        <Analytics />
      </UserProvider>
    </SettingsProvider>
  </StrictMode>,
);
