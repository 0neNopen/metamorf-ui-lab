import type { TargetAndTransition, Transition } from 'motion/react';
import type { THEME_IDS } from './registry';

/** Derived from the registry, 'swiss' through 'art-deco', so adding a theme never requires an edit here. */
export type ThemeId = (typeof THEME_IDS)[number];

/** How the dock, palette and theme sheet group the collection. */
export type ThemeCategory = 'Editorial' | 'Tactile' | 'Technical' | 'Graphic';

export type MotionPersonality =
  | 'editorial'
  | 'snappy'
  | 'fluid'
  | 'bouncy'
  | 'technical'
  | 'stepped'
  | 'tactile'
  | 'instant';

/** The synthesised voice behind clicks and theme changes. Recipes live in src/lib/sound.ts. */
export type SoundProfile =
  | 'editorial-click'
  | 'brutal-thud'
  | 'glass-ping'
  | 'clay-pop'
  | 'hardware-relay'
  | 'pixel-blip'
  | 'paper-rustle'
  | 'crt-chirp';

/** Every value here is mirrored by a `[data-theme]` block in src/styles/themes.css. */
export interface ThemeTokens {
  bgCanvas: string;
  bgSurface: string;
  bgSurfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  accentContrast: string;
  borderColor: string;
  radiusCard: string;
  radiusButton: string;
  borderWidth: string;
  shadowCard: string;
  shadowHover: string;
  backdropBlur: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
}

export interface ThemeAnatomyCard {
  index: string;
  category: 'HISTORY' | 'SURFACE' | 'TYPOGRAPHY' | 'MOTION';
  title: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
}

export type BackdropPattern =
  | 'swiss-grid'
  | 'none'
  | 'optical-grid'
  | 'ink-dots'
  | 'cyber-crosshair'
  | 'pixel-dots'
  | 'paper-grain'
  | 'crt-scanlines'
  | 'bauhaus-geo'
  | 'blueprint-grid'
  | 'riso-halftone'
  | 'deco-fan';

/** How a headline arrives. Each mode is a self-contained variant in KineticHeading. */
export type HeadingMode =
  | 'wipe'
  | 'slam'
  | 'drift'
  | 'bounce'
  | 'decode'
  | 'step'
  | 'lift'
  | 'type'
  | 'detent'
  | 'emerge'
  | 'slide'
  | 'rise'
  | 'assemble'
  | 'draft'
  | 'register'
  | 'unfold';

/**
 * A complete pose, never a partial one. Motion only animates the keys it is given, so a missing
 * key would leave the previous theme's offset behind after a switch.
 */
export interface RevealPose {
  opacity: number;
  x: number;
  y: number;
  scale: number;
  rotate: number;
  clipPath: string;
}

/** Offset applied per level of depth in the anatomy card stack. */
export interface DeckLayout {
  x: number;
  y: number;
  rotate: number;
  scale: number;
}

export interface MotionProfile {
  /** Human-readable spec printed in the hero readout. */
  label: string;
  /** The same physics for CSS. Mirrors the `--motion-*` properties in src/styles/themes.css. */
  duration: string;
  durationLong: string;
  easing: string;
  /** Hover, press and drag. */
  transition: Transition;
  /** Section entrances, which cover more distance and need longer than a hover. */
  revealTransition: Transition;
  cardHover: TargetAndTransition;
  buttonHover: TargetAndTransition;
  buttonPress: TargetAndTransition;
  revealFrom: RevealPose;
  heading: HeadingMode;
  deck: DeckLayout;
}

export type Vec3 = readonly [x: number, y: number, z: number];

export type SceneLight =
  | { kind: 'ambient'; color: string; intensity: number }
  | { kind: 'hemisphere'; color: string; groundColor: string; intensity: number }
  | { kind: 'directional'; color: string; intensity: number; position: Vec3; castShadow?: boolean };

export type IdleMotion =
  | { mode: 'spin'; speed: number }
  | { mode: 'sway'; speed: number; amplitude: number };

/** A token, or a fixed ink for the few sculptures whose colour is not in the palette. */
export type SilhouettePaint = keyof ThemeTokens | `#${string}`;

/** One primitive of the flat SVG stand-in shown while WebGL loads or when it is unavailable. */
export type SilhouetteShape = {
  /** SVG path data inside a 200 x 200 box. */
  d: string;
  fill?: SilhouettePaint;
  stroke?: SilhouettePaint;
  strokeWidth?: number;
};

export interface Scene3DConfig {
  title: string;
  material: string;
  lights: readonly SceneLight[];
  camera: { distance: number; height: number };
  /** Resting rotation in radians. Also the fixed pose under reduced motion. */
  pose: { x: number; y: number };
  idle: IdleMotion;
  /** Radians of turn at the edge of the pointer's range. */
  parallax: number;
  /** Radians of turn per viewport height scrolled. */
  scrollTurn: number;
  /** Snap rotation to multiples of this angle. 0 keeps it continuous. */
  angleStep: number;
  entrance: { scale: number; turn: number; damping: number };
  silhouette: readonly SilhouetteShape[];
}

export interface ThemeDefinition {
  id: ThemeId;
  /** Station on the design timeline. The era also names earlier influences. */
  year: number;
  /** '1' through '8'. Later themes have none and are reached with the bracket keys. */
  shortcutKey: string | null;
  category: ThemeCategory;
  /** Whether the palette is dark ink on light ground or the reverse. */
  tone: 'light' | 'dark';
  /** The theme the X-Ray comparator puts beside this one until the visitor picks another. */
  contrastWith: ThemeId;
  soundProfile: SoundProfile;
  name: string;
  /** Compact label for the dock and the mobile pill. */
  shortName: string;
  era: string;
  tagline: string;
  surfaceParadigm: string;
  motionPersonality: MotionPersonality;
  /** Visual traits the command palette can match, e.g. "amber" or "hairline". */
  traits: readonly string[];
  /** Three solid dots for the theme dock. */
  swatches: readonly [string, string, string];
  backdropPattern: BackdropPattern;
  tokens: ThemeTokens;
  /** Stands in for a border colour that shows only on the theme's own surface, when another surface borrows it. */
  lentBorder?: string;
  motion: MotionProfile;
  scene: Scene3DConfig;
  anatomyCards: readonly [ThemeAnatomyCard, ThemeAnatomyCard, ThemeAnatomyCard, ThemeAnatomyCard];
}

/** The four independent parts of a theme. Each can be borrowed from any other theme. */
export type RemixAxis = 'palette' | 'surface' | 'typography' | 'motion';

/** Which theme each axis is borrowed from. An axis that stays with the base theme is left out. */
export type RemixState = { readonly [Axis in RemixAxis]?: ThemeId };
