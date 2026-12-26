import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { AmbientBackdrop } from './components/chrome/AmbientBackdrop';
import { CommandPalette } from './components/chrome/CommandPalette';
import { FloatingThemeDock } from './components/chrome/FloatingThemeDock';
import { MobileThemeSheet } from './components/chrome/MobileThemeSheet';
import { MuseumLoupe } from './components/chrome/MuseumLoupe';
import { TopBar } from './components/chrome/TopBar';
import { HeroStage } from './components/sections/HeroStage';
import { LiveLabSection } from './components/sections/LiveLabSection';
import { StudioFooter } from './components/sections/StudioFooter';
import { ThemeXRaySection } from './components/sections/ThemeXRaySection';
import { TimeMachineSection } from './components/sections/TimeMachineSection';
import { TokenInspector } from './components/sections/TokenInspector';
import { useSpatialStage } from './context/SpatialStageContext';
import { useStudioSettings } from './context/StudioSettingsContext';
import { useTheme } from './context/ThemeContext';
import { useInterfaceSound } from './hooks/useInterfaceSound';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useLenisScroll } from './hooks/useLenisScroll';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

export function App() {
  const { setTheme, randomizeTheme, stepTheme } = useTheme();
  const { settings, updateSettings } = useStudioSettings();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [loupeActive, setLoupeActive] = useState(false);
  const toggleLoupe = () => setLoupeActive((active) => !active);
  const reducedMotion = usePrefersReducedMotion();
  const scroll = useLenisScroll(reducedMotion);
  const studio = useSpatialStage();

  useKeyboardShortcuts({
    loupeActive,
    onToggleLoupe: toggleLoupe,
    expanded: studio.expanded,
    onToggleStage: studio.expanded ? studio.close : studio.open,
    onToggleHud: studio.toggleHud,
    onTogglePalette: () => setPaletteOpen((open) => !open),
    onRandomize: () => randomizeTheme(),
    onSelectTheme: (id) => setTheme(id),
    onStepTheme: stepTheme,
    onToggleSound: () => updateSettings({ sound: !settings.sound }),
  });
  useInterfaceSound();

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <a href="#lab" className="skip-link">
        Skip to the lab
      </a>
      <AmbientBackdrop />
      <TopBar onOpenPalette={() => setPaletteOpen(true)} loupeActive={loupeActive} onToggleLoupe={toggleLoupe} />
      {/* The bottom padding keeps the floating dock clear of the last line of the footer. */}
      <main className="overflow-x-clip pb-32">
        <HeroStage scroll={scroll} />
        <TimeMachineSection />
        <LiveLabSection />
        <ThemeXRaySection />
        <TokenInspector />
        <StudioFooter />
      </main>
      <FloatingThemeDock onOpenPalette={() => setPaletteOpen(true)} />
      <MobileThemeSheet />
      {loupeActive && !studio.expanded && !paletteOpen && <MuseumLoupe />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </MotionConfig>
  );
}
