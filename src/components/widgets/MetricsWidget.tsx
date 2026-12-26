import { animate } from 'motion/react';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { VISITORS, type StressProps } from '../../data/stress';
import { axisTicks, type TelemetryPoint, type Timeframe } from '../../data/telemetry';
import { useEntrance } from '../../hooks/useEntrance';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { formatClock, formatDecimal, formatInteger } from '../../lib/format';
import { SegmentedControl } from '../controls/SegmentedControl';
import { ThemeCard } from '../motion/ThemeCard';

const TIMEFRAMES = [
  { value: '24H', label: '24H' },
  { value: '7D', label: '7D' },
  { value: '30D', label: '30D' },
] as const satisfies readonly { value: Timeframe; label: string }[];

const PERIOD_NAMES: Record<Timeframe, string> = {
  '24H': 'the last 24 hours',
  '7D': 'the last 7 days',
  '30D': 'the last 30 days',
};

const COUNT_SECONDS = 0.9;

export function MetricsWidget({ stressMode }: StressProps) {
  const long = stressMode === 'long-copy';
  const [timeframe, setTimeframe] = useState<Timeframe>(stressMode === 'dense-data' ? '30D' : '24H');
  const [asTable, setAsTable] = useState(false);
  const data = VISITORS[stressMode][timeframe];
  const change = (data.visits / data.previousVisits - 1) * 100;

  return (
    <ThemeCard index="D" title="Visitor telemetry" note="Sample data" className="lg:col-span-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl label="Timeframe" options={TIMEFRAMES} value={timeframe} onChange={setTimeframe} />
        <button
          type="button"
          className="text-link min-h-11 px-1 text-sm font-semibold"
          aria-pressed={asTable}
          onClick={() => setAsTable(!asTable)}
        >
          {asTable ? 'Show chart' : 'Show table'}
        </button>
      </div>

      {stressMode === 'error-storm' && (
        <p className="stress-alert mt-4" role="alert">Traffic dropped {Math.abs(change).toFixed(1)}%. Check the collection feed.</p>
      )}
      <dl className="visitor-stats mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-[1.6fr_1fr_1fr]">
        <div className="max-sm:col-span-2">
          <dt className="meta">{long ? 'Gesamtbesucheraufkommen im Erfassungszeitraum' : 'Visits'}</dt>
          <dd className="mt-1">
            <AnimatedFigure value={data.visits} format={formatInteger}
              className={stressMode === 'dense-data' ? 'text-[min(3rem,11cqi)] whitespace-nowrap' : 'text-5xl'} />
            <span className="meta mt-3 block">
              {change >= 0 ? '+' : ''}
              {change.toFixed(1)}% on prior period
            </span>
          </dd>
        </div>
        <div>
          <dt className="meta">{long ? 'Aufenthaltsdauer pro Museumsbesuch' : 'Median stay'}</dt>
          <dd className="mt-1">
            <AnimatedFigure value={data.dwellSeconds} format={formatClock} className="text-3xl" />
          </dd>
        </div>
        <div>
          <dt className="meta">{long ? 'Designrichtungen pro Besuch' : 'Themes tried'}</dt>
          <dd className="mt-1">
            <AnimatedFigure value={data.themesPerVisit} format={formatDecimal} className="text-3xl" />
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-1 flex-col justify-end">
        {asTable ? (
          <DataTable points={data.points} caption={`Visits over ${PERIOD_NAMES[timeframe]}`} />
        ) : (
          <ColumnChart points={data.points} period={PERIOD_NAMES[timeframe]} />
        )}
      </div>
    </ThemeCard>
  );
}

interface AnimatedFigureProps {
  value: number;
  format: (value: number) => string;
  className: string;
}

/** Puts each digit in a cell of its own, reusing the cells that are already there. */
function writeFigure(node: HTMLElement, text: string) {
  if (node.childElementCount !== text.length) {
    node.replaceChildren(...Array.from(text, () => document.createElement('span')));
  }
  Array.from(text).forEach((char, index) => {
    const cell = node.children[index];
    if (cell.textContent === char) return;
    cell.textContent = char;
    cell.className = /\d/.test(char) ? 'digit' : '';
  });
}

/** Counts up when scrolled into view and between datasets. Writes to the DOM directly, so no re-render per frame. */
function AnimatedFigure({ value, format, className }: AnimatedFigureProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shownRef = useRef(0);
  const entrance = useEntrance(ref, 0.6);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const write = (latest: number) => {
      shownRef.current = latest;
      if (ref.current) writeFigure(ref.current, format(latest));
    };
    if (entrance !== 'arrived') {
      write(entrance === 'concealed' ? 0 : value);
      return;
    }
    const counter = animate(shownRef.current, value, {
      duration: reducedMotion ? 0 : COUNT_SECONDS,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: write,
      onComplete: () => write(value),
    });
    return () => counter.stop();
  }, [value, format, entrance, reducedMotion]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className={`figure block min-h-[1em] ${className}`} />
      <span className="sr-only">{format(value)}</span>
    </>
  );
}

function ColumnChart({ points, period }: { points: readonly TelemetryPoint[]; period: string }) {
  const [active, setActive] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const peak = Math.max(...points.map((point) => point.visits));
  const ticks = axisTicks(peak);
  const top = ticks[ticks.length - 1];
  // A shorter range can leave the pointer's last index past the end.
  const activeIndex = active !== null && active < points.length ? active : null;
  const activePoint = activeIndex === null ? null : points[activeIndex];

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * points.length);
    setActive(Math.min(points.length - 1, Math.max(0, index)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = activeIndex ?? 0;
    const target = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      Home: 0,
      End: points.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = Math.min(points.length - 1, Math.max(0, target));
    plotRef.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
      {/* The headroom above the plot is where the tooltip for the tallest column goes. */}
      <div className="relative mt-14 h-40 w-9 sm:h-44" aria-hidden="true">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="meta absolute end-0 translate-y-1/2 leading-none"
            style={{ bottom: `${(tick / top) * 100}%` }}
          >
            {tick >= 10000 ? `${tick / 1000}k` : formatInteger(tick)}
          </span>
        ))}
      </div>

      <div
        ref={plotRef}
        role="group"
        aria-label={`Visits over ${period}. Use the arrow keys to read each column.`}
        className="relative mt-14 h-40 touch-pan-y sm:h-44"
        style={{ '--n': points.length }}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={(event) => {
          // A finger lifts after every tap, so a touch reading stays until the next one.
          if (event.pointerType === 'mouse') setActive(null);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
      >
        {ticks.map((tick) => (
          <span key={tick} className="plot-line" style={{ bottom: `${(tick / top) * 100}%` }} />
        ))}
        {points.map((point, index) => (
          <button
            key={index}
            type="button"
            className="plot-column"
            style={{ '--i': index }}
            data-active={index === activeIndex}
            tabIndex={index === (activeIndex ?? 0) ? 0 : -1}
            aria-label={`${point.label}, ${formatInteger(point.visits)} visits`}
            onFocus={() => setActive(index)}
          >
            <span className="plot-bar" style={{ '--v': point.visits / top }} />
          </button>
        ))}
        {activePoint && activeIndex !== null && (
          <div
            role="presentation"
            className="tooltip pointer-events-none absolute z-10 -translate-x-1/2"
            style={{
              left: `clamp(3rem, ${((activeIndex + 0.5) / points.length) * 100}%, calc(100% - 3rem))`,
              bottom: `calc(${(activePoint.visits / top) * 100}% + 0.6rem)`,
            }}
          >
            <span className="tabular block text-base font-bold">{formatInteger(activePoint.visits)}</span>
            <span className="meta block">{activePoint.label}</span>
          </div>
        )}
      </div>

      <div className="relative col-start-2 mt-2 h-5" aria-hidden="true">
        {points.map(
          (point, index) =>
            point.tick && (
              <span
                key={point.label}
                className="meta absolute top-0 whitespace-nowrap"
                style={{
                  left: `${((index + 0.5) / points.length) * 100}%`,
                  // The outermost labels would hang past the plot if they were centred.
                  translate: index === 0 ? '-20%' : index === points.length - 1 ? '-100%' : '-50%',
                }}
              >
                {point.tick}
              </span>
            ),
        )}
      </div>
    </div>
  );
}

function DataTable({ points, caption }: { points: readonly TelemetryPoint[]; caption: string }) {
  return (
    <div className="well h-61 overflow-y-auto sm:h-65" data-lenis-prevent tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="rule-b">
            <th scope="col" className="meta px-4 py-2 text-start">
              Time
            </th>
            <th scope="col" className="meta px-4 py-2 text-end">
              Visits
            </th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.label}>
              <th scope="row" className="px-4 py-1.5 text-start font-medium">
                {point.label}
              </th>
              <td className="tabular px-4 py-1.5 text-end font-mono">{formatInteger(point.visits)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
