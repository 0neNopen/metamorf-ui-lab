import type { ThemeDefinition, ThemeTokens } from './types';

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

export const TOKEN_KEYS = Object.keys(TOKEN_VARIABLES) as (keyof ThemeTokens)[];

/** A paste-ready `:root` block for the given theme. */
export function buildRootCss(theme: ThemeDefinition): string {
  const lines = TOKEN_KEYS.map((key) => `  ${TOKEN_VARIABLES[key]}: ${theme.tokens[key]};`);
  return [`/* Metamorf UI Lab: ${theme.name} */`, ':root {', ...lines, '}', ''].join('\n');
}

/**
 * Names the tokens whose stylesheet value differs from the registry. Both files are mandated, so a
 * new theme could otherwise ship with 3D colours and exported CSS that disagree with the page.
 */
export function findTokenDrift(theme: ThemeDefinition, styles: CSSStyleDeclaration): string[] {
  const normalize = (value: string) => value.replace(/\s+/g, ' ').replaceAll('"', "'").trim();
  return TOKEN_KEYS.filter(
    (key) => normalize(styles.getPropertyValue(TOKEN_VARIABLES[key])) !== normalize(theme.tokens[key]),
  ).map((key) => TOKEN_VARIABLES[key]);
}
