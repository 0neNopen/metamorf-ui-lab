import { Box, ScanSearch, Search, Shuffle, SwatchBook, Volume2, VolumeX } from 'lucide-react';
import { useSpatialStage } from '../../context/SpatialStageContext';
import { useStudioSettings } from '../../context/StudioSettingsContext';
import { originOf, useTheme } from '../../context/ThemeContext';
import { MODIFIER_KEY } from '../../lib/platform';
import { SwatchDots } from '../controls/SwatchDots';
import { ThemeButton, ThemeLink } from '../motion/ThemeButton';

const ICON = { size: 18, strokeWidth: 2.25, 'aria-hidden': true } as const;

interface TopBarProps {
  onOpenPalette: () => void;
  onToggleLoupe: () => void;
  loupeActive: boolean;
}

export function TopBar({ onOpenPalette, onToggleLoupe, loupeActive }: TopBarProps) {
  const { theme, effectiveTheme, remix, randomizeTheme, resetRemix } = useTheme();
  const { settings, updateSettings } = useStudioSettings();
  const { sound } = settings;
  const { open } = useSpatialStage();

  return (
    <header className="bar-edge sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 max-[360px]:gap-1 max-[360px]:px-1 sm:px-6 lg:px-8">
        <a
          href="#hero"
          aria-label="Metamorf UI Lab"
          className="flex min-h-11 min-w-11 flex-none items-center font-mono text-sm font-bold tracking-tight text-ink"
        >
          M<span className="max-[420px]:hidden">ETAMORF</span><span className="max-md:hidden">&nbsp;// LAB</span>
          <span aria-hidden="true" className="min-[420px]:hidden">//</span>
        </a>

        <p className="ms-4 hidden min-w-0 items-center gap-3 lg:flex" aria-live="polite">
          <SwatchDots colors={effectiveTheme.swatches} />
          <span className="truncate text-sm font-semibold">{theme.name}</span>
          <span className="meta truncate">{theme.era}</span>
        </p>

        {remix && (
          <div className="remix-badge">
            <span className="meta">Remixed</span>
            <button type="button" className="text-link" onClick={(event) => resetRemix(originOf(event))}>
              Reset<span className="sr-only"> to {theme.name}</span>
            </button>
          </div>
        )}

        <nav aria-label="Studio" className="ms-auto flex items-center gap-1 max-[360px]:gap-0 md:gap-3">
          <ThemeButton variant="secondary" iconOnly aria-label="Inspect 3D" aria-keyshortcuts="F" title="Inspect 3D (F)" onClick={open}>
            <Box {...ICON} />
          </ThemeButton>
          <ThemeButton variant="secondary" iconOnly aria-label="Museum Loupe" aria-keyshortcuts="G"
            title="Museum Loupe (G)" aria-pressed={loupeActive} onClick={onToggleLoupe}>
            <ScanSearch {...ICON} />
          </ThemeButton>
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
            aria-label="Interface sound"
            aria-keyshortcuts="M"
            aria-pressed={sound}
            onClick={() => updateSettings({ sound: !sound })}
          >
            {sound ? <Volume2 {...ICON} /> : <VolumeX {...ICON} />}
          </ThemeButton>
          {/* The M key changes the setting without moving focus here, so the change is also announced. */}
          <span role="status" className="sr-only">
            {sound ? 'Sound on' : 'Sound off'}
          </span>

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
              {MODIFIER_KEY} K
            </span>
          </ThemeButton>
        </nav>
      </div>
    </header>
  );
}
