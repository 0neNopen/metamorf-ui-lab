/** WCAG 2.1 relative luminance and contrast. Pure functions, no DOM access. */

import type { ThemeTokens } from './types';

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export type WcagLevel = 'AAA' | 'AA' | 'AA large' | 'Below AA';

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB = /^rgba?\(([^)]+)\)$/i;

export function parseColor(value: string): Rgba | null {
  const input = value.trim();
  if (input === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };

  const hex = HEX.exec(input)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((digit) => digit + digit).join('') : hex;
    const channel = (offset: number) => Number.parseInt(full.slice(offset, offset + 2), 16);
    return { r: channel(0), g: channel(2), b: channel(4), a: full.length === 8 ? channel(6) / 255 : 1 };
  }

  const parts = RGB.exec(input)?.[1]?.split(/[\s,/]+/).filter(Boolean).map(Number.parseFloat);
  if (parts && parts.length >= 3 && parts.every(Number.isFinite)) {
    return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
  }
  return null;
}

/** Flattens a translucent colour onto an opaque one, as the browser does when painting. */
export function flatten(top: Rgba, bottom: Rgba): Rgba {
  const mix = (over: number, under: number) => over * top.a + under * (1 - top.a);
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a: 1 };
}

export function relativeLuminance({ r, g, b }: Rgba): number {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/**
 * Contrast of `foreground` on `background`. Translucent colours are flattened first: the background
 * onto `canvas`, then the foreground onto the result.
 */
export function contrastRatio(foreground: string, background: string, canvas: string): number {
  const base = parseColor(canvas);
  const under = parseColor(background);
  const over = parseColor(foreground);
  if (!base || !under || !over) return Number.NaN;

  const ground = flatten(under, base);
  const light = relativeLuminance(flatten(over, ground));
  const dark = relativeLuminance(ground);
  return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
}

export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA large';
  return 'Below AA';
}

/** '#F5F4F0'. The alpha channel is left out. */
export function formatHex({ r, g, b }: Rgba): string {
  const pair = (channel: number) => Math.round(channel).toString(16).padStart(2, '0');
  return `#${pair(r)}${pair(g)}${pair(b)}`.toUpperCase();
}

/** '#F5F4F0' for solid colours, '#FFFFFF 58%' for translucent ones. */
export function formatColor(value: string): string {
  const color = parseColor(value);
  if (!color) return value;
  if (color.a === 0) return 'transparent';
  return color.a === 1 ? formatHex(color) : `${formatHex(color)} ${Math.round(color.a * 100)}%`;
}

export interface ContrastReading {
  /** The lowest ratio on any ground that text is set on. */
  ratio: number;
  verdict: 'PASS AAA' | 'PASS AA' | 'WARN';
}

/** Judges a text colour by its worst case across the canvas and both surfaces. */
export function readContrast(tokens: ThemeTokens, ink: 'textPrimary' | 'textSecondary'): ContrastReading {
  const grounds = [tokens.bgCanvas, tokens.bgSurface, tokens.bgSurfaceAlt];
  const ratio = Math.min(...grounds.map((ground) => contrastRatio(tokens[ink], ground, tokens.bgCanvas)));
  const level = wcagLevel(ratio);
  return { ratio, verdict: level === 'AAA' ? 'PASS AAA' : level === 'AA' ? 'PASS AA' : 'WARN' };
}
