import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { KitchenProvider } from './hooks/useKitchen';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KitchenProvider>
      <App />
    </KitchenProvider>
  </StrictMode>,
);