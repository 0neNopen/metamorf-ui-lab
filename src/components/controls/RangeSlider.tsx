import { useImperativeHandle, useRef, type Ref } from 'react';

export interface RangeDisplay {
  show(value: number, text: string): void;
}

interface RangeSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** Spoken value, e.g. "1:12 of 2:24". */
  valueText: string;
  onChange: (value: number) => void;
  /** A live instrument owns its own thumb and readout between renders. */
  displayRef?: Ref<RangeDisplay>;
}

/** A native range input over a token-drawn track, so keyboard and touch behaviour stay built in. */
export function RangeSlider({ label, value, min, max, step, valueText, onChange, displayRef }: RangeSliderProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(displayRef, () => ({
    show(next, text) {
      const node = input.current;
      if (!node) return;
      node.valueAsNumber = next;
      node.setAttribute('aria-valuetext', text);
      node.parentElement?.style.setProperty('--range-value', String((next - min) / (max - min)));
    },
  }), [min, max]);

  return (
    <div className="range" style={{ '--range-value': (value - min) / (max - min) }}>
      <span className="range-track" aria-hidden="true">
        <span className="range-fill" />
      </span>
      <input
        ref={input}
        type="range"
        className="range-input"
        aria-label={label}
        aria-valuetext={valueText}
        min={min}
        max={max}
        step={step}
        {...(displayRef ? { defaultValue: value } : { value })}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
