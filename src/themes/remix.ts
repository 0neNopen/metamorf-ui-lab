import { flatten, formatHex, parseColor, type Rgba } from './contrast';
import { getTheme, isThemeId, THEMES } from './registry';
import type { RemixAxis, RemixState, ThemeDefinition, ThemeId, ThemeTokens } from './types';

/** Every axis with its short name, which is both its URL parameter and its `data-` attribute on the root. */
export const REMIX_AXES = [
  { axis: 'palette', key: 'palette' },
  { axis: 'surface', key: 'surface' },
  { axis: 'typography', key: 'type' },
  { axis: 'motion', key: 'motion' },
] as const satisfies readonly { axis: RemixAxis; key: string }[];

const TOKEN_AXES: Record<keyof ThemeTokens, Exclude<RemixAxis, 'motion'>> = {
  bgCanvas: 'palette',
  bgSurface: 'palette',
  bgSurfaceAlt: 'palette',
  textPrimary: 'palette',
  textSecondary: 'palette',
  accentPrimary: 'palette',
  accentSecondary: 'palette',
  accentContrast: 'palette',
  borderColor: 'palette',
  radiusCard: 'surface',
  radiusButton: 'surface',
  borderWidth: 'surface',
  shadowCard: 'surface',
  shadowHover: 'surface',
  backdropBlur: 'surface',
  fontDisplay: 'typography',
  fontBody: 'typography',
  fontMono: 'typography',
};
const TOKEN_KEYS = Object.keys(TOKEN_AXES) as (keyof ThemeTokens)[];

/* -------------------------------------------------------------------- State */

/** The remix after borrowing one axis. Borrowing from the base theme itself gives the axis back. */
export function withAxis(base: ThemeId, remix: RemixState | null, axis: RemixAxis, id: ThemeId): RemixState | null {
  const { [axis]: _replaced, ...others } = remix ?? {};
  const next: RemixState = id === base ? others : { ...others, [axis]: id };
  return Object.keys(next).length > 0 ? next : null;
}

/** A theme id. For motion, the name of a personality also works and means the first theme that has it. */
function readAxis(axis: RemixAxis, value: string | null): ThemeId | null {
  if (isThemeId(value)) return value;
  if (axis !== 'motion') return null;
  return THEMES.find(({ motionPersonality }) => motionPersonality === value)?.id ?? null;
}

/** Reads a remix out of a query string. Anything unknown is ignored, so a mangled link still opens. */
export function parseRemix(params: URLSearchParams, base: ThemeId): RemixState | null {
  return REMIX_AXES.reduce<RemixState | null>((remix, { axis, key }) => {
    const id = readAxis(axis, params.get(key));
    return id === null ? remix : withAxis(base, remix, axis, id);
  }, null);
}

export function writeRemix(params: URLSearchParams, remix: RemixState | null): void {
  for (const { axis, key } of REMIX_AXES) {
    const id = remix?.[axis];
    if (id) params.set(key, id);
    else params.delete(key);
  }
}

/** "Swiss International", or the same with a list of what it borrows. */
export function describeLook(base: ThemeDefinition, remix: RemixState | null): string {
  const borrowed = REMIX_AXES.flatMap(({ axis }) => {
    const id = remix?.[axis];
    return id ? [`${axis} of ${getTheme(id).name}`] : [];
  });
  return borrowed.length > 0 ? `${base.name}, with the ${borrowed.join(', ')}` : base.name;
}

/* --------------------------------------------------------------- Resolution */

/** Palette tokens that shadows are drawn in, in the order they are recognised. */
const INKS = ['borderColor', 'accentPrimary', 'bgSurface', 'bgSurfaceAlt'] as const satisfies readonly (keyof ThemeTokens)[];
/** Print the edges and both underlying sheets in the borrowed palette. */
const STAND_INS: Partial<Record<ThemeId, Record<string, (typeof INKS)[number]>>> = {
  'paper-craft': { '#EAE2D0': 'bgSurface', '#BEB29F': 'borderColor', '#E1D7C2': 'bgSurfaceAlt' },
};

/** On a dark ground a highlight has to be fainter and a shadow deeper, as --sheen and --shade are in themes.css. */
const SHEEN = 0.1;
const SHADE = 3;

const opaque = (value: string, ground: string): Rgba | null => {
  const color = parseColor(value);
  const under = parseColor(ground);
  return color && under && flatten(color, under);
};

/**
 * How see-through a pane is belongs to the surface, and its hue belongs to the palette. A glass
 * palette on a solid form is flattened, and any palette on glass turns translucent.
 */
function pane(token: 'bgSurface' | 'bgSurfaceAlt', palette: ThemeDefinition, surface: ThemeDefinition): string {
  const alpha = parseColor(surface.tokens[token])?.a ?? 1;
  const own = parseColor(palette.tokens[token])?.a ?? 1;
  const color = opaque(palette.tokens[token], palette.tokens.bgCanvas);
  if (!color || (alpha === 1 && own === 1)) return palette.tokens[token];
  if (alpha === 1) return formatHex(color);
  return `rgba(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}, ${alpha})`;
}

/**
 * A shadow printed in one of its theme's own palette colours follows the new palette. One in an ink
 * of its own keeps it, like the yellow bar beside a Bauhaus card.
 */
function recast(shadow: string, surface: ThemeDefinition, palette: ThemeDefinition, colors: ThemeTokens): string {
  const inked = shadow.replace(/#[0-9A-F]{6}/gi, (hex) => {
    const token = INKS.find((ink) => surface.tokens[ink] === hex) ?? STAND_INS[surface.id]?.[hex];
    return token ? colors[token] : hex;
  });
  if (palette.tone === 'light') return inked;
  return inked.replace(/rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/g, (_match, red: string, _g, _b, alpha: string) => {
    const [ink, strength] = red === '255' ? ['255, 255, 255', SHEEN] : ['0, 0, 0', SHADE];
    return `rgba(${ink}, ${Number(Math.min(1, Number(alpha) * strength).toFixed(3))})`;
  });
}

/** The theme that supplies each axis. */
function sourcesOf(base: ThemeDefinition, remix: RemixState | null): Record<RemixAxis, ThemeDefinition> {
  const source = (axis: RemixAxis) => {
    const id = remix?.[axis];
    return id ? getTheme(id) : base;
  };
  return {
    palette: source('palette'),
    surface: source('surface'),
    typography: source('typography'),
    motion: source('motion'),
  };
}

/**
 * What is on screen: the base theme with the borrowed axes in place. Its name, story, sculpture and
 * lights stay its own. Without a remix this is the base theme itself.
 */
export function resolveEffectiveTheme(base: ThemeDefinition, remix: RemixState | null): ThemeDefinition {
  if (remix === null) return base;
  const { palette, surface, typography, motion } = sourcesOf(base, remix);

  const tokens: ThemeTokens = {
    ...palette.tokens,
    radiusCard: surface.tokens.radiusCard,
    radiusButton: surface.tokens.radiusButton,
    borderWidth: surface.tokens.borderWidth,
    backdropBlur: surface.tokens.backdropBlur,
    shadowCard: surface.tokens.shadowCard,
    shadowHover: surface.tokens.shadowHover,
    fontDisplay: typography.tokens.fontDisplay,
    fontBody: typography.tokens.fontBody,
    fontMono: typography.tokens.fontMono,
  };
  if (palette !== surface) {
    tokens.bgSurface = pane('bgSurface', palette, surface);
    tokens.bgSurfaceAlt = pane('bgSurfaceAlt', palette, surface);
    tokens.borderColor = palette.lentBorder ?? palette.tokens.borderColor;
    tokens.shadowCard = recast(surface.tokens.shadowCard, surface, palette, tokens);
    tokens.shadowHover = recast(surface.tokens.shadowHover, surface, palette, tokens);
  }

  return {
    ...base,
    tone: palette.tone,
    swatches: palette.swatches,
    backdropPattern: surface.backdropPattern,
    surfaceParadigm: surface.surfaceParadigm,
    soundProfile: surface.soundProfile,
    motionPersonality: motion.motionPersonality,
    motion: motion.motion,
    tokens,
  };
}

/**
 * The tokens a remix had to adapt, which the stylesheet therefore cannot supply. They are the only
 * inline styles a remix needs, and there are none for a pure theme.
 */
export function adaptedTokens(base: ThemeDefinition, remix: RemixState | null): (keyof ThemeTokens)[] {
  const sources = sourcesOf(base, remix);
  const { tokens } = resolveEffectiveTheme(base, remix);
  return TOKEN_KEYS.filter((token) => tokens[token] !== sources[TOKEN_AXES[token]].tokens[token]);
}

const COLORS = TOKEN_KEYS.filter((token) => TOKEN_AXES[token] === 'palette');

/** The same tokens with every colour solid, for paint that cannot be see-through. */
export function solidTokens(tokens: ThemeTokens): ThemeTokens {
  const solid = { ...tokens };
  for (const token of COLORS) {
    const color = parseColor(tokens[token]);
    if (color && color.a < 1) solid[token] = formatHex(opaque(tokens[token], tokens.bgCanvas) ?? color);
  }
  return solid;
}
