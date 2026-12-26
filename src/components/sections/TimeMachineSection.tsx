import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, type PointerEvent } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { CHRONOLOGICAL_THEMES as stations } from '../../themes/registry';
import { ThemeButton } from '../motion/ThemeButton';

const last = stations.length - 1;
const clamp = (index: number) => Math.max(0, Math.min(last, index));

/** Each station gets equal travel, even when two movements arrived a year apart. */
export function TimeMachineSection() {
  const { theme, setTheme } = useTheme();
  const index = stations.indexOf(theme);
  const gesture = useRef<{ id: number; start: number; dragging: boolean } | null>(null);
  const step = (next: number) => setTheme(stations[clamp(next)].id, 'scrub');

  function tune(event: PointerEvent<HTMLDivElement>, release = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    if (Math.abs(event.clientX - drag.start) >= 4) drag.dragging = true;
    if (!drag.dragging && !release) return;

    const { left, width } = event.currentTarget.getBoundingClientRect();
    const next = clamp(Math.floor((event.clientX - left) / width * stations.length));
    if (release) gesture.current = null;
    if (drag.dragging) step(next);
    else setTheme(stations[next].id, { x: event.clientX, y: event.clientY });
  }

  return (
    <section id="timeline" aria-labelledby="timeline-title" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
      <div data-scroll-anchor className="reading-pane rule-t pt-6">
        <div className="flex items-center justify-between gap-2">
          <h2 id="timeline-title" className="meta text-ink">Design timeline</h2>
          <span className="meta">1842 – 2026</span>
        </div>
        <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 sm:grid-cols-[auto_1fr_auto]">
          <span className="figure text-5xl tabular-nums sm:text-7xl">{theme.year}</span>
          <div aria-live="polite" aria-atomic="true" className="max-sm:col-span-2 max-sm:row-start-2 sm:ms-4">
            <p className="title">{theme.name}</p>
            <p className="meta mt-1">{theme.era}</p>
          </div>
          <div className="flex gap-3">
            <ThemeButton variant="secondary" iconOnly aria-label="Previous era" disabled={index === 0}
              onClick={() => step(index - 1)}>
              <ArrowLeft size={19} />
            </ThemeButton>
            <ThemeButton variant="secondary" iconOnly aria-label="Next era" disabled={index === last}
              onClick={() => step(index + 1)}>
              <ArrowRight size={19} />
            </ThemeButton>
          </div>
        </div>
        <div
          className="time-dial mt-6"
          role="slider"
          tabIndex={0}
          aria-labelledby="timeline-title"
          aria-valuemin={stations[0].year}
          aria-valuemax={stations[last].year}
          aria-valuenow={theme.year}
          aria-valuetext={`${theme.year}, ${theme.name}`}
          onKeyDown={(event) => {
            const keys: Record<string, number> = {
              Home: 0, End: last, ArrowLeft: index - 1, ArrowDown: index - 1,
              ArrowRight: index + 1, ArrowUp: index + 1,
            };
            if (!Object.hasOwn(keys, event.key)) return;
            event.preventDefault();
            step(keys[event.key]);
          }}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            gesture.current = { id: event.pointerId, start: event.clientX, dragging: false };
          }}
          onPointerMove={(event) => tune(event)}
          onPointerUp={(event) => tune(event, true)}
          onLostPointerCapture={() => { gesture.current = null; }}
        >
          {stations.map(({ id, year, name }) => (
            <span key={id} className="time-stop" data-active={id === theme.id} title={`${year} · ${name}`} aria-hidden>
              <span className="time-ticks"><i /><i /><i /><i /><i /></span>
              <span className="time-label">{year}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
