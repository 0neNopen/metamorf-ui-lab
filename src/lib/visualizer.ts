/** Canvas renderer for the audio widget. All geometry and colour comes from `--viz-*` tokens. */

interface VisualizerTokens {
  bars: number;
  gap: number;
  radius: number;
  /** Height of one segment. 0 draws solid bars. */
  cell: number;
  cellGap: number;
  stroke: number;
  /** Grow from the centre line instead of the floor. */
  mirror: boolean;
  on: string;
  off: string;
  /** Bars of a paused frame. */
  idle: string;
  peak: string;
  ink: string;
}

const MIN_BAR_WIDTH = 2;
/** Above this level a mirrored bar switches to the peak colour. */
const HOT_LEVEL = 0.7;

export function readVisualizerTokens(element: Element): VisualizerTokens {
  const styles = getComputedStyle(element);
  const text = (name: string) => styles.getPropertyValue(name).trim();
  const number = (name: string) => Number.parseFloat(text(name)) || 0;
  return {
    bars: number('--viz-bars'),
    gap: number('--viz-gap'),
    radius: number('--viz-radius'),
    cell: number('--viz-cell'),
    cellGap: number('--viz-cell-gap'),
    stroke: number('--viz-stroke'),
    mirror: number('--viz-mirror') === 1,
    on: text('--viz-on'),
    off: text('--viz-off'),
    idle: text('--viz-idle'),
    peak: text('--viz-peak'),
    ink: text('--text-primary'),
  };
}

/** The theme's bar count, reduced when the canvas is too narrow to keep bars visible. */
export function barCount(tokens: VisualizerTokens, width: number): number {
  return Math.max(1, Math.min(tokens.bars, Math.floor((width + tokens.gap) / (tokens.gap + MIN_BAR_WIDTH))));
}

/** Draws one frame. A paused frame keeps its shape but loses its light: one idle tone, no peaks. */
export function drawBars(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  levels: Float32Array,
  peaks: Float32Array,
  tokens: VisualizerTokens,
  playing: boolean,
): void {
  const count = barCount(tokens, width);
  const barWidth = (width - tokens.gap * (count - 1)) / count;
  const radius = Math.min(tokens.radius, barWidth / 2);
  const on = playing ? tokens.on : tokens.idle;
  const hot = playing ? tokens.peak : tokens.idle;
  context.clearRect(0, 0, width, height);

  const fillBar = (x: number, y: number, barHeight: number, color: string) => {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, barWidth, barHeight, Math.min(radius, barHeight / 2));
    context.fill();
  };

  for (let index = 0; index < count; index += 1) {
    const x = index * (barWidth + tokens.gap);
    const level = levels[index];
    const peak = peaks[index];

    if (tokens.cell > 0) {
      const pitch = tokens.cell + tokens.cellGap;
      const rows = Math.floor((height + tokens.cellGap) / pitch);
      const lit = Math.round(level * rows);
      const peakRow = Math.min(rows, Math.round(peak * rows)) - 1;
      for (let row = 0; row < rows; row += 1) {
        const color = row === peakRow ? hot : row < lit ? on : tokens.off;
        fillBar(x, height - row * pitch - tokens.cell, tokens.cell, color);
      }
      continue;
    }

    if (tokens.mirror) {
      const barHeight = Math.max(MIN_BAR_WIDTH, level * height);
      const color = level > HOT_LEVEL ? hot : level > 0.03 ? on : tokens.off;
      fillBar(x, (height - barHeight) / 2, barHeight, color);
      continue;
    }

    const barHeight = Math.max(MIN_BAR_WIDTH, level * (height - 6));
    fillBar(x, height - barHeight, barHeight, level > 0.02 ? on : tokens.off);
    if (tokens.stroke > 0 && barHeight > tokens.stroke * 2) {
      const inset = tokens.stroke / 2;
      context.strokeStyle = tokens.ink;
      context.lineWidth = tokens.stroke;
      context.strokeRect(x + inset, height - barHeight + inset, barWidth - tokens.stroke, barHeight);
    }
    if (playing && peak > 0.04) {
      fillBar(x, Math.min(height - barHeight, height - peak * (height - 6)) - 6, 3, hot);
    }
  }
}
