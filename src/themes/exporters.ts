import { formatHex, parseColor } from './contrast';
import { cssVariables } from './css';
import type { ThemeDefinition, ThemeTokens } from './types';

/** Pure text generators. Each takes the effective theme, so a remix exports as readily as a preset. */
type Exporter = (theme: ThemeDefinition, title?: string) => string;

const heading = (title: string) => `/* Metamorf UI Lab: ${title} */`;
const block = (selector: string, groups: readonly (readonly string[])[]) =>
  `${selector} {\n${groups.map((lines) => lines.map((line) => `  ${line}\n`).join('')).join('\n')}}\n`;

/** What the palette tokens are called where a name has to say what the colour is for. */
const COLOR_NAMES = {
  canvas: 'bgCanvas',
  surface: 'bgSurface',
  'surface-alt': 'bgSurfaceAlt',
  ink: 'textPrimary',
  'ink-soft': 'textSecondary',
  accent: 'accentPrimary',
  'accent-2': 'accentSecondary',
  'on-accent': 'accentContrast',
  line: 'borderColor',
} as const satisfies Record<string, keyof ThemeTokens>;

/* --------------------------------------------------------------------- CSS */

/** A paste-ready `:root` block. */
export const buildRootCss: Exporter = (theme, title = theme.name) =>
  `${heading(title)}\n${block(':root', [cssVariables(theme).map(([name, value]) => `${name}: ${value};`)])}`;

/* ------------------------------------------------------------- Tailwind v4 */

const blurRadius = (filter: string) => /blur\(([^)]+)\)/.exec(filter)?.[1] ?? null;

/**
 * An `@theme` block for a Tailwind CSS v4 stylesheet. It yields utilities such as `bg-canvas`,
 * `text-ink-soft`, `rounded-card`, `shadow-card`, `font-display` and `ease-theme`.
 */
export const buildTailwindV4Theme: Exporter = (theme, title = theme.name) => {
  const { tokens, motion } = theme;
  const blur = blurRadius(tokens.backdropBlur);
  // Tailwind joins shadows into one list, and `none` inside a list would void all of them.
  const shadow = (value: string) => (value === 'none' ? '0 0 #0000' : value);

  return `${heading(title)}\n${block('@theme', [
    Object.entries(COLOR_NAMES).map(([name, token]) => `--color-${name}: ${tokens[token]};`),
    [
      `--font-display: ${tokens.fontDisplay};`,
      `--font-body: ${tokens.fontBody};`,
      `--font-mono: ${tokens.fontMono};`,
      `--default-font-family: ${tokens.fontBody};`,
    ],
    [
      `--radius-card: ${tokens.radiusCard};`,
      `--radius-button: ${tokens.radiusButton};`,
      `--default-border-width: ${tokens.borderWidth};`,
      `--shadow-card: ${shadow(tokens.shadowCard)};`,
      `--shadow-hover: ${shadow(tokens.shadowHover)};`,
      ...(blur ? [`--blur-pane: ${blur};`] : []),
    ],
    [
      `--ease-theme: ${motion.easing};`,
      `--default-transition-duration: ${motion.duration};`,
      `--default-transition-timing-function: ${motion.easing};`,
    ],
  ])}`;
};

/* ------------------------------------------------------------- Tokens JSON */

/** '#FFFFFF', or with an alpha pair '#FFFFFF94'. */
function hexToken(value: string): string {
  const color = parseColor(value);
  if (!color) return value;
  const alpha = Math.round(color.a * 255);
  return formatHex(color) + (alpha < 255 ? alpha.toString(16).padStart(2, '0').toUpperCase() : '');
}

/** One object per layer of a box-shadow, and an empty list for `none`. */
function shadowLayers(value: string) {
  if (value === 'none') return [];
  return value.split(/,(?![^(]*\))/).map((layer) => {
    const color = /#[0-9a-f]+|rgba?\([^)]*\)/i.exec(layer)?.[0] ?? 'transparent';
    const [offsetX, offsetY, blur, spread = '0px'] = layer
      .replace(color, '')
      .replace('inset', '')
      .trim()
      .split(/\s+/)
      .map((length) => (length === '0' ? '0px' : length));
    return { color: hexToken(color), offsetX, offsetY, blur, spread, inset: layer.includes('inset') };
  });
}

function easingToken(easing: string) {
  const points = /^cubic-bezier\(([^)]+)\)$/.exec(easing)?.[1];
  // Springs and steps have no type of their own in that format, so their CSS form is passed on as it is.
  return points ? { $type: 'cubicBezier', $value: points.split(',').map(Number) } : { $value: easing };
}

/** JSON that keeps whatever fits on one line, which JSON.stringify cannot be told. */
function formatJson(value: unknown, indent = ''): string {
  const oneLine = (item: unknown): string => {
    if (Array.isArray(item)) return `[${item.map(oneLine).join(', ')}]`;
    if (typeof item !== 'object' || item === null) return JSON.stringify(item);
    const pairs = Object.entries(item).map(([key, entry]) => `${JSON.stringify(key)}: ${oneLine(entry)}`);
    return `{ ${pairs.join(', ')} }`;
  };

  const short = oneLine(value);
  if (typeof value !== 'object' || value === null || indent.length + short.length <= 72) return short;

  const deeper = `${indent}  `;
  const [open, close] = Array.isArray(value) ? '[]' : '{}';
  const lines = Array.isArray(value)
    ? value.map((item) => formatJson(item, deeper))
    : Object.entries(value).map(([key, item]) => `${JSON.stringify(key)}: ${formatJson(item, deeper)}`);
  return `${open}\n${lines.map((line) => deeper + line).join(',\n')}\n${indent}${close}`;
}

/**
 * Grouped tokens modelled on the W3C Design Tokens format, with `$type` and `$value`. Values keep
 * their short CSS form, which people can read.
 */
export const buildTokensJson: Exporter = (theme, title = theme.name) => {
  const { tokens, motion, motionPersonality } = theme;
  const families = (stack: string) => stack.split(',').map((family) => family.trim().replaceAll("'", ''));
  const spring = motion.transition.type === 'spring' ? motion.transition : null;

  const text = formatJson({
    $description: `Metamorf UI Lab: ${title}`,
    color: {
      $type: 'color',
      ...Object.fromEntries(
        Object.entries(COLOR_NAMES).map(([name, token]) => [name, { $value: hexToken(tokens[token]) }]),
      ),
    },
    typography: {
      $type: 'fontFamily',
      display: { $value: families(tokens.fontDisplay) },
      body: { $value: families(tokens.fontBody) },
      mono: { $value: families(tokens.fontMono) },
    },
    geometry: {
      'radius-card': { $type: 'dimension', $value: tokens.radiusCard },
      'radius-button': { $type: 'dimension', $value: tokens.radiusButton },
      'border-width': { $type: 'dimension', $value: tokens.borderWidth },
      'shadow-card': { $type: 'shadow', $value: shadowLayers(tokens.shadowCard) },
      'shadow-hover': { $type: 'shadow', $value: shadowLayers(tokens.shadowHover) },
      'backdrop-filter': { $value: tokens.backdropBlur },
    },
    motion: {
      personality: { $value: motionPersonality },
      duration: { $type: 'duration', $value: motion.duration },
      'duration-long': { $type: 'duration', $value: motion.durationLong },
      easing: easingToken(motion.easing),
      ...(spring && {
        spring: { $value: { stiffness: spring.stiffness, damping: spring.damping, mass: spring.mass ?? 1 } },
      }),
    },
  });
  return `${text}\n`;
};

export const EXPORT_FORMATS = [
  { value: 'css', label: 'CSS', detail: ' :root', noun: 'CSS variables', build: buildRootCss },
  { value: 'tailwind', label: 'Tailwind v4', detail: ' @theme', noun: 'Tailwind theme', build: buildTailwindV4Theme },
  { value: 'json', label: 'Tokens', detail: ' JSON', noun: 'design tokens', build: buildTokensJson },
] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number]['value'];
