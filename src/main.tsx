import 'lenis/dist/lenis.css';
import './styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { SpatialStageProvider } from './context/SpatialStageContext';
import { StudioSettingsProvider } from './context/StudioSettingsContext';
import { applyLook, resolveInitialLook, ThemeProvider } from './context/ThemeContext';

const container = document.getElementById('root');
if (!container) throw new Error('index.html is missing the #root element');

// Applied before the first render so that every layout effect measures the right theme.
const initialLook = resolveInitialLook();
applyLook(initialLook);

createRoot(container).render(
  <StrictMode>
    <ThemeProvider initialLook={initialLook}>
      <StudioSettingsProvider>
        <SpatialStageProvider>
          <App />
        </SpatialStageProvider>
      </StudioSettingsProvider>
    </ThemeProvider>
  </StrictMode>,
);
