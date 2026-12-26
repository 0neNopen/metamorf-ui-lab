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
import { playSound } from '../lib/sound';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { findTokenDrift, TOKEN_VARIABLES } from '../themes/css';
import { DEFAULT_THEME_ID, getTheme, isThemeId, neighbourOf, THEMES } from '../themes/registry';
import { adaptedTokens, parseRemix, REMIX_AXES, resolveEffectiveTheme, withAxis, writeRemix } from '../themes/remix';
import type { RemixAxis, RemixState, ThemeDefinition, ThemeId } from '../themes/types';

/** Also read by the pre-paint script in index.html. */
const STORAGE_KEY = 'metamorf-theme';
const URL_PARAM = 'theme';

export interface RippleOrigin {
  x: number;
  y: number;
}

/** What the page wears: a preset, and what it borrows from other presets. */
export interface Look {
  themeId: ThemeId;
  /** Null for a pure preset. */
  remix: RemixState | null;
}

interface ThemeContextValue {
  /** The preset itself: its name, story, sculpture and lights. */
  theme: ThemeDefinition;
  /** What is on screen: the preset with the borrowed axes in place. The preset itself without a remix. */
  effectiveTheme: ThemeDefinition;
  remix: RemixState | null;
  /** Puts on a pure preset, which ends any remix. Without an origin the ripple starts at the viewport centre. */
  setTheme: (id: ThemeId, origin?: RippleOrigin | 'scrub') => void;
  randomizeTheme: (origin?: RippleOrigin) => void;
  /** One theme along in registry order, wrapping at both ends. */
  stepTheme: (step: 1 | -1) => void;
  setRemixAxis: (axis: RemixAxis, id: ThemeId, origin?: RippleOrigin) => void;
  resetRemix: (origin?: RippleOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readUrlTheme(params: URLSearchParams): ThemeId | null {
  const requested = params.get(URL_PARAM);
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

/** URL first, then localStorage, then swiss. A remix lives in the URL only, so a bare visit is a pure preset. */
export function resolveInitialLook(): Look {
  const params = new URLSearchParams(window.location.search);
  const themeId = readUrlTheme(params) ?? readStoredTheme() ?? DEFAULT_THEME_ID;
  return { themeId, remix: parseRemix(params, themeId) };
}

/** Everything about a look that lives outside React: root attributes, title, URL and storage. */
export function applyLook({ themeId, remix }: Look): void {
  const root = document.documentElement;
  const base = getTheme(themeId);
  const theme = resolveEffectiveTheme(base, remix);

  root.dataset.theme = themeId;
  for (const { axis, key } of REMIX_AXES) {
    const id = remix?.[axis];
    if (id) root.dataset[key] = id;
    else delete root.dataset[key];
  }
  // The attributes bring almost everything. Only values adapted to an unusual match go inline.
  const adapted = new Set(adaptedTokens(base, remix));
  for (const [token, name] of Object.entries(TOKEN_VARIABLES) as [keyof ThemeDefinition['tokens'], string][]) {
    if (adapted.has(token)) root.style.setProperty(name, theme.tokens[token]);
    else root.style.removeProperty(name);
  }
  tidyInlineStyle();

  document.title = `${theme.name}${remix ? ', remixed' : ''} | Metamorf UI Lab`;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.tokens.bgCanvas);

  const url = new URL(window.location.href);
  url.searchParams.set(URL_PARAM, themeId);
  writeRemix(url.searchParams, remix);
  window.history.replaceState(window.history.state, '', url);

  try {
    window.localStorage.setItem(STORAGE_KEY, themeId);
  } catch {
    // Private browsing can refuse storage. The URL still carries the theme.
  }

  if (import.meta.env.DEV) {
    const drift = findTokenDrift(theme, getComputedStyle(root));
    if (drift.length > 0) {
      console.error(`themes.css and registry.ts disagree on "${url.search}": ${drift.join(', ')}`);
    }
  }
}

/**
 * Drops the style attribute once nothing is in it. Chrome writes that attribute lazily, and removing
 * it unwritten leaves an empty one behind, so it has to be read first.
 */
function tidyInlineStyle(): void {
  const root = document.documentElement;
  if (root.getAttribute('style') === '') root.removeAttribute('style');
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

function clearRipple(): void {
  for (const name of ['--vt-x', '--vt-y', '--vt-radius']) document.documentElement.style.removeProperty(name);
  tidyInlineStyle();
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

export function ThemeProvider({ initialLook, children }: { initialLook: Look; children: ReactNode }) {
  const [look, setLook] = useState<Look>(initialLook);
  /** The most recently requested look, which is ahead of state while a transition is starting. */
  const requestedRef = useRef<Look>(initialLook);
  const rippleRef = useRef<ViewTransition | null>(null);

  const changeLook = useCallback((next: Look, origin?: RippleOrigin | 'scrub') => {
    requestedRef.current = next;
    playSound(resolveEffectiveTheme(getTheme(next.themeId), next.remix).soundProfile, origin === 'scrub' ? 'tap' : 'switch');

    const commit = () => {
      // A skipped transition can still run its update callback after a newer scrub.
      if (requestedRef.current !== next) return;
      holdScrollAnchor(() => {
        // The attributes go first so layout effects below measure the new look.
        applyLook(next);
        flushSync(() => setLook(next));
      });
    };

    if (origin === 'scrub') {
      rippleRef.current?.skipTransition();
      // Resolve ink and surfaces in the same style pass, even across light/dark stops.
      const root = document.documentElement;
      root.dataset.scrubbing = '';
      try {
        commit();
      } finally {
        delete root.dataset.scrubbing;
      }
      return;
    }
    if (!canRipple()) {
      commit();
      return;
    }

    placeRipple(origin);
    const transition = document.startViewTransition(commit);
    rippleRef.current = transition;
    // Switching again mid-ripple skips this one, which rejects `ready`. That is expected.
    transition.ready.catch(() => undefined);
    void transition.finished.then(() => {
      // A newer ripple still needs its coordinates.
      if (rippleRef.current === transition) clearRipple();
    });
  }, []);

  const setTheme = useCallback(
    (themeId: ThemeId, origin?: RippleOrigin | 'scrub') => {
      const { themeId: current, remix } = requestedRef.current;
      if (themeId !== current || remix !== null) changeLook({ themeId, remix: null }, origin);
    },
    [changeLook],
  );

  const randomizeTheme = useCallback(
    (origin?: RippleOrigin) => {
      const others = THEMES.filter((theme) => theme.id !== requestedRef.current.themeId);
      setTheme(others[Math.floor(Math.random() * others.length)].id, origin);
    },
    [setTheme],
  );

  // Steps from the last request, so quick presses during a ripple are all counted.
  const stepTheme = useCallback(
    (step: 1 | -1) => setTheme(neighbourOf(requestedRef.current.themeId, step)),
    [setTheme],
  );

  const setRemixAxis = useCallback(
    (axis: RemixAxis, id: ThemeId, origin?: RippleOrigin) => {
      const { themeId, remix } = requestedRef.current;
      if (id !== (remix?.[axis] ?? themeId)) changeLook({ themeId, remix: withAxis(themeId, remix, axis, id) }, origin);
    },
    [changeLook],
  );

  const resetRemix = useCallback(
    (origin?: RippleOrigin) => setTheme(requestedRef.current.themeId, origin),
    [setTheme],
  );

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const themeId = readUrlTheme(params);
      if (themeId) changeLook({ themeId, remix: parseRemix(params, themeId) });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [changeLook]);

  useEffect(warmFonts, []);

  const value = useMemo(() => {
    const theme = getTheme(look.themeId);
    const effectiveTheme = resolveEffectiveTheme(theme, look.remix);
    return {
      theme,
      effectiveTheme,
      remix: look.remix,
      setTheme,
      randomizeTheme,
      stepTheme,
      setRemixAxis,
      resetRemix,
    };
  }, [look, setTheme, randomizeTheme, stepTheme, setRemixAxis, resetRemix]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/**
 * Draws its children in a theme of their own, whatever the page is wearing. The attribute carries the
 * tokens, and the context carries what CSS cannot: the way buttons in here move.
 */
export function ThemeScope({ themeId, ...props }: { themeId: ThemeId } & ComponentProps<'div'>) {
  const page = useTheme();
  const value = useMemo(() => {
    const theme = getTheme(themeId);
    return { ...page, theme, effectiveTheme: theme, remix: null };
  }, [page, themeId]);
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
