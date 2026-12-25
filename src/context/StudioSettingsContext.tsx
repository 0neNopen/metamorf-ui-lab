import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export const DENSITIES = ['compact', 'regular', 'airy'] as const;
export type Density = (typeof DENSITIES)[number];

/** What the Preferences tab controls. */
export interface StudioSettings {
  /** Clicks for controls and a short signature for each theme. Off until a visitor asks for it. */
  sound: boolean;
  texture: boolean;
  parallax: boolean;
  /** Artifact idle speed in percent of the theme's own pace. */
  rotation: number;
  density: Density;
}

export const DEFAULT_SETTINGS: StudioSettings = {
  sound: false,
  texture: true,
  parallax: true,
  rotation: 100,
  density: 'regular',
};

const STORAGE_KEY = 'metamorf-settings';

interface StudioSettingsValue {
  settings: StudioSettings;
  updateSettings: (patch: Partial<StudioSettings>) => void;
}

const StudioSettingsContext = createContext<StudioSettingsValue | null>(null);

function readSettings(): StudioSettings {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
    const stored = (typeof parsed === 'object' && parsed !== null ? parsed : {}) as Partial<
      Record<keyof StudioSettings, unknown>
    >;
    return {
      sound: typeof stored.sound === 'boolean' ? stored.sound : DEFAULT_SETTINGS.sound,
      texture: typeof stored.texture === 'boolean' ? stored.texture : DEFAULT_SETTINGS.texture,
      parallax: typeof stored.parallax === 'boolean' ? stored.parallax : DEFAULT_SETTINGS.parallax,
      rotation:
        typeof stored.rotation === 'number' && stored.rotation >= 0 && stored.rotation <= 200
          ? stored.rotation
          : DEFAULT_SETTINGS.rotation,
      density: DENSITIES.find((density) => density === stored.density) ?? DEFAULT_SETTINGS.density,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function StudioSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    document.documentElement.dataset.density = settings.density;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage can be blocked. Preferences then last for this visit only.
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const value = useMemo(() => ({ settings, updateSettings }), [settings, updateSettings]);
  return <StudioSettingsContext value={value}>{children}</StudioSettingsContext>;
}

export function useStudioSettings(): StudioSettingsValue {
  const context = useContext(StudioSettingsContext);
  if (!context) throw new Error('useStudioSettings must be used inside StudioSettingsProvider');
  return context;
}
