import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

/** The divider never reaches the edge, so neither side can be lost behind it. */
export const SPLIT_MIN = 5;
export const SPLIT_MAX = 95;
const STEP = 5;

const clampSplit = (value: number) => Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, value));

/** Where a pointer sits across a frame, in percent. Borders are left out, as they are for the layers inside. */
export function splitAt(clientX: number, frame: HTMLElement): number {
  const left = frame.getBoundingClientRect().left + frame.clientLeft;
  return clampSplit(((clientX - left) / frame.clientWidth) * 100);
}

interface SplitDividerProps {
  frameRef: RefObject<HTMLElement | null>;
  /** Percent of the frame's width, from SPLIT_MIN to SPLIT_MAX. */
  value: number;
  valueText: string;
  onChange: (value: number) => void;
  onDragChange: (dragging: boolean) => void;
}

/** A slider in the shape of a line. Captures the pointer, so a fast drag can leave the frame and keep hold. */
export function SplitDivider({ frameRef, value, valueText, onChange, onDragChange }: SplitDividerProps) {
  /** Distance from the line to where it was picked up, so that taking hold never moves it. */
  const gripRef = useRef(0);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    gripRef.current = event.clientX - (left + width / 2);
    event.currentTarget.setPointerCapture(event.pointerId);
    onDragChange(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!frameRef.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    onChange(splitAt(event.clientX - gripRef.current, frameRef.current));
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const target = {
      ArrowLeft: value - STEP,
      ArrowDown: value - STEP,
      ArrowRight: value + STEP,
      ArrowUp: value + STEP,
      Home: SPLIT_MIN,
      End: SPLIT_MAX,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    // A drag can stop anywhere, and the first key press brings the line back to a whole step.
    onChange(clampSplit(Math.round(target / STEP) * STEP));
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Divider between the two themes"
      aria-orientation="horizontal"
      aria-valuemin={SPLIT_MIN}
      aria-valuemax={SPLIT_MAX}
      aria-valuenow={Math.round(value)}
      aria-valuetext={valueText}
      className="xray-divider"
      style={{ left: `${value}%` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onLostPointerCapture={() => onDragChange(false)}
      onKeyDown={onKeyDown}
    >
      <span className="xray-handle" aria-hidden="true">
        <ChevronLeft size={16} strokeWidth={3} />
        <ChevronRight size={16} strokeWidth={3} />
      </span>
    </div>
  );
}
