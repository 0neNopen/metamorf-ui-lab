import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { originOf, useTheme } from '../../context/ThemeContext';
import { prefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { MODIFIER_KEY } from '../../lib/platform';
import { THEME_GROUPS, THEMES } from '../../themes/registry';
import type { ThemeCategory } from '../../themes/types';
import { SwatchDots } from '../controls/SwatchDots';

type DockFilter = 'All' | ThemeCategory;

const FILTERS: readonly DockFilter[] = ['All', ...THEME_GROUPS.map(({ category }) => category)];

/** Pixels kept free beside the theme on show, so that part of its neighbour is always in sight. */
const PEEK = 56;

const ICON = { size: 18, strokeWidth: 2.25, 'aria-hidden': true } as const;

/**
 * Theme switcher for 768px and up. MobileThemeSheet covers everything narrower. One row at any width:
 * the shell never changes size, so the filters stay under the pointer while the strip beside them does.
 */
export function FloatingThemeDock({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { theme: current, effectiveTheme, setTheme } = useTheme();
  const { motion: profile } = effectiveTheme;
  const stripRef = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState<DockFilter>('All');
  const [ends, setEnds] = useState({ start: true, end: false });

  // A theme chosen elsewhere can belong to another category. The dock turns to it, so its mark stays visible.
  const [markedId, setMarkedId] = useState(current.id);
  if (markedId !== current.id) {
    setMarkedId(current.id);
    if (filter !== 'All' && filter !== current.category) setFilter(current.category);
  }

  const measure = () => {
    const strip = stripRef.current;
    if (!strip) return;
    const start = strip.scrollLeft <= 1;
    const end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
    setEnds((now) => (now.start === start && now.end === end ? now : { start, end }));
  };

  /** Brings the theme on show into the strip, if it is not there already. */
  const reveal = (behavior: ScrollBehavior) => {
    const strip = stripRef.current;
    const item = strip?.querySelector<HTMLElement>('.dock-item:has([aria-current="true"])');
    if (strip && item) {
      const before = item.offsetLeft - PEEK;
      const after = item.offsetLeft + item.offsetWidth + PEEK - strip.clientWidth;
      if (strip.scrollLeft > before) strip.scrollTo({ left: before, behavior });
      else if (strip.scrollLeft < after) strip.scrollTo({ left: after, behavior });
    }
    measure();
  };

  const revealedRef = useRef(current.id);
  useLayoutEffect(() => {
    const switched = revealedRef.current !== current.id;
    revealedRef.current = current.id;
    reveal(switched && !prefersReducedMotion() ? 'smooth' : 'instant');
  }, [current.id, filter]);

  // Fonts that arrive late and a resized window both move the mark without a change of theme.
  const onReflow = useEffectEvent(() => reveal('instant'));
  useEffect(() => {
    window.addEventListener('resize', onReflow);
    document.fonts.addEventListener('loadingdone', onReflow);
    return () => {
      window.removeEventListener('resize', onReflow);
      document.fonts.removeEventListener('loadingdone', onReflow);
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const strip = stripRef.current;
    strip?.scrollBy({
      left: direction * (strip.clientWidth - PEEK * 2),
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  };

  return (
    <nav
      aria-label="Theme dock"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-4 md:flex lg:px-6"
    >
      <div className="dock-shell dock-bar pointer-events-auto">
        <div role="group" aria-label="Filter by category" className="dock-section max-lg:hidden">
          {FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              className="dock-filter"
              aria-pressed={name === filter}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <ul ref={stripRef} className="dock-strip" data-lenis-prevent-horizontal onScroll={measure}>
          {THEMES.filter(({ category }) => filter === 'All' || category === filter).map((theme) => {
            // Starts the accessible name too, so voice control can press what it reads.
            const label = [theme.shortcutKey, theme.shortName].filter(Boolean).join(' ');
            return (
              <li key={theme.id} className="dock-item">
                <motion.button
                  type="button"
                  className="dock-button"
                  aria-current={theme.id === current.id}
                  aria-label={`${label}, ${theme.name}`}
                  aria-keyshortcuts={theme.shortcutKey ?? undefined}
                  whileHover="buttonHover"
                  whileTap="buttonPress"
                  onClick={(event) => setTheme(theme.id, originOf(event))}
                >
                  <motion.span
                    className="dock-face"
                    variants={{ buttonHover: profile.buttonHover, buttonPress: profile.buttonPress }}
                    transition={profile.transition}
                  >
                    <SwatchDots colors={theme.swatches} />
                    <span>{label}</span>
                  </motion.span>
                </motion.button>
              </li>
            );
          })}
        </ul>

        {/* For pointers without a sideways wheel. Focus and assistive tech walk the whole list as it is. */}
        {filter === 'All' && (
          <div aria-hidden="true" className="dock-section">
            <button type="button" tabIndex={-1} className="dock-tool" disabled={ends.start} onClick={() => page(-1)}>
              <ChevronLeft {...ICON} />
            </button>
            <button type="button" tabIndex={-1} className="dock-tool" disabled={ends.end} onClick={() => page(1)}>
              <ChevronRight {...ICON} />
            </button>
          </div>
        )}

        <div className="dock-section">
          <button
            type="button"
            className="dock-tool"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={onOpenPalette}
          >
            <Search {...ICON} />
            <span className="sr-only">Find a theme</span>
            <span className="kbd max-xl:hidden" aria-hidden="true">
              {MODIFIER_KEY} K
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}
