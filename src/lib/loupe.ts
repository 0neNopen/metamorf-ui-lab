import { contrastRatio, flatten, parseColor, wcagLevel, type Rgba } from '../themes/contrast';

// Browsers serialize the lab's color-mix() tokens as color(srgb …).
function computedColor(value: string): Rgba | null {
  const channels = /^color\(srgb (.+)\)$/.exec(value)?.[1].split(/[\s/]+/).map(Number);
  if (!channels || !channels.every(Number.isFinite)) return parseColor(value);
  const [r, g, b, a = 1] = channels;
  return { r: r * 255, g: g * 255, b: b * 255, a };
}

const rgb = ({ r, g, b, a }: Rgba) => `rgba(${r}, ${g}, ${b}, ${a})`;

export function resolveEffectiveBackground(element: Element): string {
  const layers: Rgba[] = [];
  let current: Element | null = element;
  while (current) {
    const layer = computedColor(getComputedStyle(current).backgroundColor);
    if (layer?.a) {
      layers.push(layer);
      if (layer.a === 1) break;
    }
    current = current.parentElement;
  }
  const canvas = getComputedStyle(document.documentElement).getPropertyValue('--bg-canvas');
  let ground = parseColor(canvas) ?? { r: 255, g: 255, b: 255, a: 1 };
  for (const layer of layers.reverse()) ground = flatten(layer, ground);
  return rgb(ground);
}

const trimPx = (value: string) => value.replace(/\d+\.\d{2,}/g, (number) => String(+Number(number).toFixed(1)));

export function measureElement(element: Element) {
  const style = getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  const tag = element.localName;
  const landmark = element.closest('section[id], header, footer, nav');
  const context = landmark?.id || landmark?.localName;
  const name = context && context !== tag ? `${tag} / ${context}` : tag;
  const dimensions = `${+rect.width.toFixed(1)} × ${+rect.height.toFixed(1)} px`;
  const ink = computedColor(style.color);
  let contrast = 'No text sample';
  if (tag === 'canvas') {
    contrast = element.closest('.stage-canvas') ? '3D stage' : '2D canvas';
  } else if (ink && tag !== 'html' && tag !== 'body') {
    const ground = resolveEffectiveBackground(element);
    const ratio = contrastRatio(rgb(ink), ground, ground);
    contrast = `${ratio.toFixed(2)}:1 · ${wcagLevel(ratio)}`;
  }

  return {
    rect, name, dimensions, contrast,
    family: style.fontFamily.split(',')[0].replace(/["']/g, ''),
    type: `${trimPx(style.fontSize)} / ${trimPx(style.lineHeight)} · ${style.fontWeight}`,
    radius: trimPx(style.borderRadius),
    border: trimPx(style.borderWidth),
    padding: trimPx(style.padding),
  };
}
