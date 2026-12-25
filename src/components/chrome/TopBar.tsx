import { Search, Shuffle, SwatchBook } from 'lucide-react';
import { originOf, useTheme } from '../../context/ThemeContext';
import { SwatchDots } from '../controls/SwatchDots';
import { ThemeButton, ThemeLink } from '../motion/ThemeButton';

const MODIFIER = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';

const ICON = { size: 18, strokeWidth: 2.25, 'aria-hidden': true } as const;

export function TopBar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { theme, randomizeTheme } = useTheme();

  return (
    <header className="bar-edge sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#hero"
          className="flex min-h-11 flex-none items-center font-mono text-sm font-bold tracking-tight text-ink"
        >
          METAMORF // LAB
        </a>

        <p className="ms-4 hidden min-w-0 items-center gap-3 lg:flex" aria-live="polite">
          <SwatchDots colors={theme.swatches} />
          <span className="truncate text-sm font-semibold">{theme.name}</span>
          <span className="meta truncate">{theme.era}</span>
        </p>

        <nav aria-label="Studio" className="ms-auto flex items-center gap-2 sm:gap-3">
          <ThemeLink href="#inspector" variant="secondary" iconOnly className="sm:hidden" aria-label="Token inspector">
            <SwatchBook {...ICON} />
          </ThemeLink>
          <a
            href="#inspector"
            className="text-link hidden min-h-11 items-center px-2 text-sm font-semibold sm:inline-flex"
          >
            Tokens
          </a>

          <ThemeButton
            variant="secondary"
            iconOnly
            className="xl:hidden"
            aria-label="Random theme"
            aria-keyshortcuts="R"
            onClick={(event) => randomizeTheme(originOf(event))}
          >
            <Shuffle {...ICON} />
          </ThemeButton>
          <ThemeButton
            variant="secondary"
            className="max-xl:hidden"
            aria-keyshortcuts="R"
            onClick={(event) => randomizeTheme(originOf(event))}
          >
            Random
            <span className="kbd" aria-hidden="true">
              R
            </span>
          </ThemeButton>

          <ThemeButton
            variant="secondary"
            iconOnly
            className="xl:hidden"
            aria-label="Find a theme"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={onOpenPalette}
          >
            <Search {...ICON} />
          </ThemeButton>
          <ThemeButton
            variant="secondary"
            className="max-xl:hidden"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={onOpenPalette}
          >
            Find
            <span className="kbd" aria-hidden="true">
              {MODIFIER} K
            </span>
          </ThemeButton>
        </nav>
      </div>
    </header>
  );
}
