import type { MotionProfile, ThemeDefinition, ThemeTokens } from './types';

/** The CSS custom property behind each token, in export order. */
export const TOKEN_VARIABLES = {
  bgCanvas: '--bg-canvas',
  bgSurface: '--bg-surface',
  bgSurfaceAlt: '--bg-surface-alt',
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
  accentPrimary: '--accent-primary',
  accentSecondary: '--accent-secondary',
  accentContrast: '--accent-contrast',
  borderColor: '--border-color',
  radiusCard: '--radius-card',
  radiusButton: '--radius-button',
  borderWidth: '--border-width',
  shadowCard: '--shadow-card',
  shadowHover: '--shadow-hover',
  backdropBlur: '--backdrop-blur',
  fontDisplay: '--font-display',
  fontBody: '--font-body',
  fontMono: '--font-mono',
} as const satisfies Record<keyof ThemeTokens, `--${string}`>;

const MOTION_VARIABLES = {
  duration: '--motion-duration',
  durationLong: '--motion-duration-long',
  easing: '--motion-ease',
} as const satisfies Partial<Record<keyof MotionProfile, `--${string}`>>;

/** Every custom property a theme promises, with its value: the token contract, then motion. */
export function cssVariables({ tokens, motion }: ThemeDefinition): [name: `--${string}`, value: string][] {
  return [
    ...Object.entries(TOKEN_VARIABLES).map(([key, name]): [`--${string}`, string] => [
      name,
      tokens[key as keyof ThemeTokens],
    ]),
    ...Object.entries(MOTION_VARIABLES).map(([key, name]): [`--${string}`, string] => [
      name,
      motion[key as keyof typeof MOTION_VARIABLES],
    ]),
  ];
}

/**
 * Names the properties whose stylesheet value differs from the registry. Both files are mandated, so
 * a new theme could otherwise ship with 3D colours and exported CSS that disagree with the page.
 */
export function findTokenDrift(theme: ThemeDefinition, styles: CSSStyleDeclaration): string[] {
  const normalize = (value: string) => value.replace(/\s+/g, ' ').replaceAll('"', "'").trim();
  return cssVariables(theme)
    .filter(([name, value]) => normalize(styles.getPropertyValue(name)) !== normalize(value))
    .map(([name]) => name);
}
