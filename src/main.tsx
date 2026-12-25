import 'lenis/dist/lenis.css';
import './styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { StudioSettingsProvider } from './context/StudioSettingsContext';
import { applyTheme, resolveInitialTheme, ThemeProvider } from './context/ThemeContext';
import { getTheme } from './themes/registry';

const container = document.getElementById('root');
if (!container) throw new Error('index.html is missing the #root element');

// Applied before the first render so that every layout effect measures the right theme.
const initialThemeId = resolveInitialTheme();
applyTheme(getTheme(initialThemeId));

createRoot(container).render(
  <StrictMode>
    <ThemeProvider initialThemeId={initialThemeId}>
      <StudioSettingsProvider>
        <App />
      </StudioSettingsProvider>
    </ThemeProvider>
  </StrictMode>,
);
