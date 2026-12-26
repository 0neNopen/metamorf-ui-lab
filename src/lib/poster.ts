import { contrastRatio } from '../themes/contrast';
import { CHRONOLOGICAL_THEMES, getTheme } from '../themes/registry';
import { REMIX_AXES, solidTokens } from '../themes/remix';
import type { RemixState, SilhouettePaint, ThemeDefinition } from '../themes/types';

export type PosterFormat = 'portrait' | 'landscape';

const family = (stack: string) => stack.split(',')[0].replace(/["']/g, '');
const number = (value: number) => String(value).padStart(2, '0');
// Equal black/white contrast occurs at the geometric mean of 1:1 and 21:1.
const inkOn = (color: string) => contrastRatio('#000000', color, color) >= Math.sqrt(21) ? '#000000' : '#FFFFFF';

async function loadSculpture(snapshot: string | null) {
  if (!snapshot) return null;
  const image = new Image();
  image.src = snapshot;
  try {
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

function silhouette(ctx: CanvasRenderingContext2D, theme: ThemeDefinition, x: number, y: number, size: number) {
  const tokens = solidTokens(theme.tokens);
  const paint = (color: SilhouettePaint) => color in tokens ? tokens[color as keyof typeof tokens] : color;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 200, size / 200);
  ctx.lineJoin = 'round';
  for (const shape of theme.scene.silhouette) {
    const path = new Path2D(shape.d);
    if (shape.fill) {
      ctx.fillStyle = paint(shape.fill);
      ctx.fill(path);
    }
    if (shape.stroke) {
      ctx.strokeStyle = paint(shape.stroke);
      ctx.lineWidth = shape.strokeWidth ?? 1;
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

/** Choose the largest balanced setting that fits the title block in the actual display face. */
function titleLines(ctx: CanvasRenderingContext2D, title: string, width: number, height: number) {
  const words = title.split(' ');
  let best = { lines: [title], size: 0, score: 0 };
  for (let i = 1; i <= words.length; i++) {
    for (let j = i; j <= words.length; j++) {
      const lines = [words.slice(0, i), words.slice(i, j), words.slice(j)].filter(line => line.length);
      const widths = lines.map(line => ctx.measureText(line.join(' ')).width);
      const widest = Math.max(...widths);
      const size = Math.floor(Math.min(128, height / (lines.length * 1.06), 100 * width / widest));
      const score = size * (0.85 + 0.15 * Math.min(...widths) / widest);
      if (score > best.score) best = { lines: lines.map(line => line.join(' ')), size, score };
    }
  }
  return best;
}

function drawPoster(
  ctx: CanvasRenderingContext2D, theme: ThemeDefinition, remix: RemixState | null, image: HTMLImageElement | null,
) {
  const { width, height } = ctx.canvas;
  const tall = height > width;
  const t = solidTokens(theme.tokens);
  const { textPrimary: ink, fontDisplay: display, fontBody: body, fontMono: mono } = t;
  const edge = 54;
  const right = width - edge;
  const span = right - edge;
  const column = tall ? span : 704;
  const rule = Math.max(1, parseFloat(t.borderWidth));
  const index = CHRONOLOGICAL_THEMES.findIndex(({ id }) => id === theme.id) + 1;

  function block(x: number, y: number, w: number, h: number, color = ink) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function type(
    text: string, x: number, y: number, max: number, size = 20, face = mono,
    weight = 500, color = ink, align: CanvasTextAlign = 'left',
  ) {
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${face}`;
    const measured = ctx.measureText(text);
    // Centre on the visible glyphs. Newsreader and Silkscreen have very different baselines.
    ctx.fillText(text, x, y + (measured.actualBoundingBoxAscent - measured.actualBoundingBoxDescent) / 2, max);
  }

  block(0, 0, width, height, t.bgCanvas);
  block(edge, 42, 28, 28, t.accentPrimary);
  type(remix ? 'REMIX EDITION' : 'DESIGN COLLECTION', edge + 46, 56, 260, 22, mono, 700);
  type(`${theme.category}   /   ${theme.era}`.toUpperCase(), right, 56, span - 340, 21, mono, 500, ink, 'right');
  block(edge, 92, span, rule);

  ctx.font = `700 100px ${display}`;
  const title = titleLines(ctx, theme.name + (remix ? ' Remix' : ''), column, tall ? 206 : 280);
  const centre = tall ? 213 : 259;
  title.lines.forEach((line, i) => {
    const y = centre + (i - (title.lines.length - 1) / 2) * title.size * 1.06;
    type(line, edge, y, column, title.size, display, 700);
  });

  // The vertical year band and registration marks share a frame with the live sculpture.
  const frameX = tall ? edge : 806;
  const frameY = tall ? 338 : 122;
  const frameH = tall ? 540 : 618;
  const band = tall ? 156 : 108;
  const field = frameX + band;
  const frameW = right - field;
  block(frameX, frameY, right - frameX, frameH, ink);
  block(field, frameY + rule, frameW - rule, frameH - 2 * rule, t.bgSurfaceAlt);
  block(frameX + rule, frameY + rule, band - 2 * rule, frameH - 2 * rule, t.accentPrimary);
  ctx.save();
  ctx.translate(frameX + band / 2, frameY + frameH / 2);
  ctx.rotate(-Math.PI / 2);
  type(String(theme.year), 0, 0, frameH - 36, band * 0.99, mono, 700, inkOn(t.accentPrimary), 'center');
  ctx.restore();
  for (const x of [field + 26, right - 26]) {
    for (const y of [frameY + 26, frameY + frameH - 26]) {
      block(x - 10, y - 1, 20, 2);
      block(x - 1, y - 10, 2, 20);
    }
  }
  for (let i = 1; i < 20; i++) {
    const tick = i % 5 === 0 ? 16 : 7;
    block(right - tick, Math.round(frameY + i * frameH / 20), tick, 1);
  }
  const size = Math.min(frameH, frameW);
  const x = field + (frameW - size) / 2;
  if (image) ctx.drawImage(image, x, frameY, size, size);
  else silhouette(ctx, theme, x, frameY, size);
  type(`FIG. ${number(index)}   /   ${theme.scene.title}`, frameX, frameY + frameH + 31, right - frameX, 19);

  // Each ratio refers to the actual black or white lettering printed on that swatch.
  const paletteY = tall ? 962 : 464;
  type('PALETTE   /   WCAG 2.1', edge, paletteY - 23, column, 17, mono, 700);
  const colors = [t.bgCanvas, t.bgSurface, t.textPrimary, t.accentPrimary, t.accentSecondary, t.bgSurfaceAlt, t.textSecondary];
  const chips = [...new Set(colors)].slice(0, 5);
  block(edge, paletteY, column, 100);
  chips.forEach((color, i) => {
    const start = edge + Math.round(i * column / chips.length);
    const end = edge + Math.round((i + 1) * column / chips.length);
    const label = inkOn(color);
    const ratio = contrastRatio(label, color, t.bgCanvas);
    block(start + 1, paletteY + 1, end - start - 2, 98, color);
    type(color.toUpperCase(), start + 14, paletteY + 33, end - start - 24, 22, mono, 700, label);
    type(`${ratio.toFixed(2)}:1`, start + 14, paletteY + 70, end - start - 24, 18, mono, 500, label);
  });

  const fonts = [['DISPLAY', display], ['BODY', body], ['MONO', mono]];
  const base = paletteY + 137;
  fonts.forEach(([role, face], i) => {
    const start = edge + Math.round(i * column / 3);
    type(role, start, base, column / 3, 17, mono, 700);
    type(family(face), start, base + 39, column / 3 - 16, tall ? 31 : 24, face, 500);
  });
  block(edge, base + 77, column, 1);
  type('SURFACE', edge, base + 108, 120, 17, mono, 700);
  type(theme.surfaceParadigm, edge + 142, base + 108, column - 142, 22, body);
  type('MOTION', edge, base + 145, 120, 17, mono, 700);
  type(theme.motion.label, edge + 142, base + 145, column - 142, 22, body);

  block(edge, height - 93, span, rule);
  type('METAMORF // LAB', edge, height - 51, 270, 26, mono, 700);
  const sources = REMIX_AXES.flatMap(({ axis }) => remix?.[axis] ? [getTheme(remix[axis]).shortName] : []);
  const stamp = `SPECIMEN   ${number(index)} / ${CHRONOLOGICAL_THEMES.length}`;
  type([...sources, stamp].join('   /   '), right, height - 51, span - 290, 20, mono, 500, ink, 'right');
}

export async function downloadPoster(
  theme: ThemeDefinition, remix: RemixState | null, format: PosterFormat, snapshot: string | null,
) {
  const { fontDisplay, fontBody, fontMono } = theme.tokens;
  const [image] = await Promise.all([
    loadSculpture(snapshot),
    ...[fontDisplay, fontBody, fontMono].flatMap(stack =>
      [500, 700].map(weight => document.fonts.load(`${weight} 24px ${stack}`).catch(() => undefined))),
  ]);
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = format === 'portrait' ? [1080, 1350] : [1600, 900];
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  drawPoster(ctx, theme, remix, image);

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG encoding failed');
  const link = document.createElement('a');
  link.download = `metamorf-${theme.id}${remix ? '-remix' : ''}-${format}.png`;
  link.href = URL.createObjectURL(blob);
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}
