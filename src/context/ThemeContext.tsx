import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { holdScrollAnchor } from '../hooks/useLenisScroll';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { findTokenDrift } from '../themes/css';
import { DEFAULT_THEME_ID, getTheme, isThemeId, neighbourOf, THEMES } from '../themes/registry';
import type { ThemeDefinition, ThemeId } from '../themes/types';

/** Also read by the pre-paint script in index.html. */
const STORAGE_KEY = 'metamorf-theme';
const URL_PARAM = 'theme';

export interface RippleOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: ThemeDefinition;
  /** Without an origin the ripple starts at the viewport centre. */
  setTheme: (id: ThemeId, origin?: RippleOrigin) => void;
  randomizeTheme: (origin?: RippleOrigin) => void;
  /** One theme along in registry order, wrapping at both ends. */
  stepTheme: (step: 1 | -1) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readUrlTheme(): ThemeId | null {
  const requested = new URLSearchParams(window.location.search).get(URL_PARAM);
  return isThemeId(requested) ? requested : null;
}

function readStoredTheme(): ThemeId | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isThemeId(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** URL first, then localStorage, then swiss. */
export function resolveInitialTheme(): ThemeId {
  return readUrlTheme() ?? readStoredTheme() ?? DEFAULT_THEME_ID;
}

/** Everything about a theme that lives outside React: root attribute, title, URL and storage. */
export function applyTheme(theme: ThemeDefinition): void {
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  document.title = `${theme.name} | Metamorf UI Lab`;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.tokens.bgCanvas);

  const url = new URL(window.location.href);
  url.searchParams.set(URL_PARAM, theme.id);
  window.history.replaceState(window.history.state, '', url);

  try {
    window.localStorage.setItem(STORAGE_KEY, theme.id);
  } catch {
    // Private browsing can refuse storage. The URL still carries the theme.
  }

  if (import.meta.env.DEV) {
    const drift = findTokenDrift(theme, getComputedStyle(root));
    if (drift.length > 0) {
      console.error(`themes.css and registry.ts disagree on "${theme.id}": ${drift.join(', ')}`);
    }
  }
}

/** A keyboard-triggered click has no position (detail is 0), so it falls back to the centre. */
export function originOf(event: MouseEvent): RippleOrigin | undefined {
  return event.detail === 0 ? undefined : { x: event.clientX, y: event.clientY };
}

function placeRipple(origin?: RippleOrigin): void {
  const root = document.documentElement;
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty('--vt-x', `${x}px`);
  root.style.setProperty('--vt-y', `${y}px`);
  root.style.setProperty('--vt-radius', `${endRadius}px`);
}

function canRipple(): boolean {
  return (
    typeof document.startViewTransition === 'function' &&
    document.visibilityState === 'visible' &&
    !prefersReducedMotion()
  );
}

/** Milliseconds of quiet after the page has loaded before the other themes' fonts are fetched. */
const FONT_DELAY = 1200;

/** Fetch every theme's fonts ahead of time, so the first switch does not flash a fallback. */
function warmFonts(): () => void {
  let timer = 0;
  const load = () => {
    const stacks = new Set(THEMES.flatMap(({ tokens }) => [tokens.fontDisplay, tokens.fontBody, tokens.fontMono]));
    for (const stack of stacks) {
      for (const weight of [400, 500, 600, 700]) {
        document.fonts.load(`${weight} 1em ${stack}`).catch(() => undefined);
      }
    }
  };
  const schedule = () => {
    timer = window.setTimeout(load, FONT_DELAY);
  };
  // The load event waits for the stylesheet that declares the fonts. Until then there are none to fetch.
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  return () => {
    window.removeEventListener('load', schedule);
    window.clearTimeout(timer);
  };
}

export function ThemeProvider({ initialThemeId, children }: { initialThemeId: ThemeId; children: ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>(initialThemeId);
  /** The most recently requested theme, which is ahead of state while a transition is starting. */
  const requestedRef = useRef<ThemeId>(initialThemeId);

  const setTheme = useCallback((id: ThemeId, origin?: RippleOrigin) => {
    if (id === requestedRef.current) return;
    requestedRef.current = id;

    const commit = () => {
      holdScrollAnchor(() => {
        // The attribute goes first so layout effects below measure the new theme.
        applyTheme(getTheme(id));
        flushSync(() => setThemeId(id));
      });
    };

    if (!canRipple()) {
      commit();
      return;
    }

    placeRipple(origin);
    const transition = document.startViewTransition(commit);
    // Switching again mid-ripple skips this one, which rejects `ready`. That is expected.
    transition.ready.catch(() => undefined);
  }, []);

  const randomizeTheme = useCallback(
    (origin?: RippleOrigin) => {
      const others = THEMES.filter((theme) => theme.id !== requestedRef.current);
      setTheme(others[Math.floor(Math.random() * others.length)].id, origin);
    },
    [setTheme],
  );

  // Steps from the last request, so quick presses during a ripple are all counted.
  const stepTheme = useCallback((step: 1 | -1) => setTheme(neighbourOf(requestedRef.current, step)), [setTheme]);

  useEffect(() => {
    const onPopState = () => {
      const id = readUrlTheme();
      if (id) setTheme(id);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setTheme]);

  useEffect(warmFonts, []);

  const value = useMemo(
    () => ({ theme: getTheme(themeId), setTheme, randomizeTheme, stepTheme }),
    [themeId, setTheme, randomizeTheme, stepTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/**
 * Draws its children in a theme of their own, whatever the page is wearing. The attribute carries the
 * tokens, and the context carries what CSS cannot: the way buttons in here move.
 */
export function ThemeScope({ themeId, ...props }: { themeId: ThemeId } & ComponentProps<'div'>) {
  const page = useTheme();
  const value = useMemo(() => ({ ...page, theme: getTheme(themeId) }), [page, themeId]);
  return (
    <ThemeContext value={value}>
      <div {...props} data-theme={themeId} />
    </ThemeContext>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
