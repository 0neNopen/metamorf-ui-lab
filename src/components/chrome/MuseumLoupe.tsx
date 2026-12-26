import { useEffect, useRef } from 'react';
import { measureElement } from '../../lib/loupe';

const rows = {
  family: 'Family',
  type: 'Size / line · wt',
  radius: 'Radius',
  border: 'Border',
  padding: 'Padding',
  contrast: 'WCAG 2.1',
} as const;

/** An event-driven overlay. Pointer samples never enter React state. */
export function MuseumLoupe() {
  const outline = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = outline.current;
    const card = panel.current;
    if (!box || !card) return;
    const fields = card.querySelectorAll<HTMLElement>('[data-reading]');
    let point: { x: number; y: number } | null = null;
    let pinned: Element | null = null;
    let frame = 0;

    function update() {
      frame = 0;
      if (!box || !card) return;
      const target = pinned ?? (point && document.elementFromPoint(point.x, point.y));
      if (!target?.isConnected || target.closest('dialog[open]')) {
        box.hidden = card.hidden = true;
        return;
      }
      const { rect, ...readings } = measureElement(target);
      box.hidden = card.hidden = false;
      box.style.transform = `translate(${rect.left}px, ${rect.top}px)`;
      box.style.width = `${rect.width}px`;
      box.style.height = `${rect.height}px`;
      for (const field of fields) {
        const value = readings[field.dataset.reading as keyof typeof readings];
        if (field.textContent !== value) field.textContent = value;
      }

      // A touch reading stays docked while the finger scrolls the target past it.
      const gap = 12;
      const right = document.documentElement.clientWidth - card.offsetWidth - gap;
      const bottom = window.innerHeight - card.offsetHeight - gap;
      const x = point?.x ?? 0;
      const y = point?.y ?? 0;
      const left = pinned ? (right + gap) / 2 : x + 20 < right ? x + 20 : x - card.offsetWidth - 20;
      const dock = rect.top > window.innerHeight / 2 ? 116 : bottom - 72;
      const top = pinned ? dock : y + 20 < bottom ? y + 20 : y - card.offsetHeight - 20;
      card.style.transform = `translate(${Math.max(gap, Math.min(left, right))}px, ${Math.max(gap, Math.min(top, bottom))}px)`;
    }

    const schedule = () => { frame ||= requestAnimationFrame(update); };
    const track = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pinned = null;
      point = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const pin = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return;
      pinned = document.elementFromPoint(event.clientX, event.clientY);
      schedule();
    };
    const leave = () => { point = null; schedule(); };
    const changes = new MutationObserver(schedule);
    changes.observe(document.documentElement, { attributes: true });
    window.addEventListener('pointermove', track);
    window.addEventListener('pointerup', pin);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    document.addEventListener('transitionend', schedule);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      changes.disconnect();
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerup', pin);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
      document.removeEventListener('transitionend', schedule);
      document.documentElement.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="loupe-overlay" aria-hidden>
      <div className="mx-auto grid h-full max-w-7xl grid-cols-4 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
        {Array.from({ length: 12 }, (_, i) => <i key={i} className={i >= 4 ? 'max-md:hidden' : ''} />)}
      </div>
      <div className="loupe-status">Loupe active · Esc / G to exit</div>
      <div ref={outline} className="loupe-box" hidden><i /><i /><i /><i /></div>
      <div ref={panel} className="loupe-card" hidden>
        <div className="flex justify-between gap-2 border-b pb-2 font-bold">
          <span data-reading="name" /><span data-reading="dimensions" />
        </div>
        <dl>
          {Object.entries(rows).map(([id, label]) => (
            <div key={id} className="flex justify-between gap-2">
              <dt>{label}</dt><dd data-reading={id} />
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
