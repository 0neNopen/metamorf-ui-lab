import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ThemeId } from '../themes/types';

export type RenderMode = 'material' | 'wireframe' | 'clay' | 'normals';

/** The synth, DOM sliders and renderer exchange samples without scheduling React work. */
function useSpatialSignals() {
  const explodeRef = useRef(0);
  const lightAzimuthRef = useRef(0);
  const splitRatioRef = useRef(0.5);
  const synthPulseRef = useRef({ energy: 0, hit: 0 });
  const invalidateRef = useRef(() => {});
  const captureSnapshotRef = useRef<() => string | null>(() => null);
  const hudHeightRef = useRef(0);

  return useMemo(() => ({
    explodeRef, lightAzimuthRef, splitRatioRef, synthPulseRef, invalidateRef, hudHeightRef, captureSnapshotRef,
  }), []);
}

export type SpatialSignals = ReturnType<typeof useSpatialSignals>;

function useStudio() {
  const signals = useSpatialSignals();
  const [expanded, setExpanded] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [renderMode, setRenderMode] = useState<RenderMode>('material');
  const [compareThemeId, setCompareThemeId] = useState<ThemeId | null>(null);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  const close = () => {
    setExpanded(false);
    setHudHidden(false);
    setRenderMode('material');
    setCompareThemeId(null);
    signals.explodeRef.current = 0;
    signals.lightAzimuthRef.current = 0;
    signals.splitRatioRef.current = 0.5;
  };

  return {
    signals, expanded, hudHidden, renderMode, compareThemeId, resetCameraNonce,
    open: () => setExpanded(true), close,
    toggleHud: () => setHudHidden((hidden) => !hidden),
    resetCamera: () => setResetCameraNonce((value) => value + 1),
    setRenderMode, setCompareThemeId,
  };
}

const SpatialStageContext = createContext<ReturnType<typeof useStudio> | null>(null);

export function SpatialStageProvider({ children }: { children: ReactNode }) {
  return <SpatialStageContext value={useStudio()}>{children}</SpatialStageContext>;
}

export function useSpatialStage() {
  const studio = useContext(SpatialStageContext);
  if (!studio) throw new Error('Missing SpatialStageProvider');
  return studio;
}
