import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './lib/firebase';
import { Analytics } from '@vercel/analytics/react';
import { SettingsProvider } from './context/SettingsContext.tsx';
import { UserProvider } from './context/UserContext.tsx';
import { MobileGoogleAuthBridgeView } from './views/MobileGoogleAuthBridgeView.tsx';

const isMobileGoogleAuthBridge =
  typeof window !== 'undefined' && window.location.pathname === '/auth/mobile-google';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isMobileGoogleAuthBridge ? (
      <MobileGoogleAuthBridgeView />
    ) : (
      <SettingsProvider>
        <UserProvider>
          <App />
          <Analytics />
        </UserProvider>
      </SettingsProvider>
    )}
  </StrictMode>,
);
