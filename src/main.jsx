import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/theme.css';
import './styles/estados.css';

import { CartProvider } from './context/CartProvider.jsx';
import { AuthProvider } from './context/AuthProvider.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { PageErrorNotificationsProvider } from './components/PageErrorNotifications.jsx';
import { SyncNotice } from './components/SyncNotice.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <PageErrorNotificationsProvider>
        <AuthProvider>
          <CartProvider>
            <App />
            <SyncNotice />
          </CartProvider>
        </AuthProvider>
      </PageErrorNotificationsProvider>
    </ErrorBoundary>
  </StrictMode>,
)
