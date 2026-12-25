import type { TargetAndTransition, Transition } from 'motion/react';
import type { THEME_IDS } from './registry';

/**
 * 'swiss' | 'neobrutalism' | 'liquid-glass' | 'claymorphism' | 'industrial-cyber'
 * | 'pixel-retro' | 'paper-craft' | 'retro-terminal'
 *
 * Derived from the registry so that adding a theme never requires an edit here.
 */
export type ThemeId = (typeof THEME_IDS)[number];

export type MotionPersonality =
  | 'editorial'
  | 'snappy'
  | 'fluid'
  | 'bouncy'
  | 'technical'
  | 'stepped'
  | 'tactile'
  | 'instant';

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
  | 'cyber-crosshair'
  | 'pixel-dots'
  | 'paper-grain'
  | 'crt-scanlines';

/** How a headline arrives. Each mode is a self-contained variant in KineticHeading. */
export type HeadingMode = 'wipe' | 'slam' | 'drift' | 'bounce' | 'decode' | 'step' | 'lift' | 'type';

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

/** One primitive of the flat SVG stand-in shown while WebGL loads or when it is unavailable. */
export type SilhouetteShape = {
  /** SVG path data inside a 200 x 200 box. */
  d: string;
  fill?: keyof ThemeTokens;
  stroke?: keyof ThemeTokens;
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
  /** '1' through '8' in phase 1. */
  shortcutKey: string;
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
  motion: MotionProfile;
  scene: Scene3DConfig;
  anatomyCards: readonly [ThemeAnatomyCard, ThemeAnatomyCard, ThemeAnatomyCard, ThemeAnatomyCard];
}
