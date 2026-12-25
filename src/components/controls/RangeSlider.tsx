interface RangeSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** Spoken value, e.g. "1:12 of 2:24". */
  valueText: string;
  onChange: (value: number) => void;
}

/** A native range input over a token-drawn track, so keyboard and touch behaviour stay built in. */
export function RangeSlider({ label, value, min, max, step, valueText, onChange }: RangeSliderProps) {
  return (
    <div className="range" style={{ '--range-value': (value - min) / (max - min) }}>
      <span className="range-track" aria-hidden="true">
        <span className="range-fill" />
      </span>
      <input
        type="range"
        className="range-input"
        aria-label={label}
        aria-valuetext={valueText}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
