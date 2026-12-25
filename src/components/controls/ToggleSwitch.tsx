import { useId } from 'react';

interface ToggleSwitchProps {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  tabIndex?: number;
}

export function ToggleSwitch({ label, hint, checked, onChange, tabIndex }: ToggleSwitchProps) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-hint`}
      className="switch"
      tabIndex={tabIndex}
      onClick={() => onChange(!checked)}
    >
      <span className="min-w-0">
        <span id={`${id}-label`} className="block text-[0.9375rem] leading-snug font-semibold">
          {label}
        </span>
        <span id={`${id}-hint`} className="block text-[0.8125rem] leading-snug text-soft">
          {hint}
        </span>
      </span>
      <span className="switch-track" aria-hidden="true">
        <span className="switch-knob" />
      </span>
    </button>
  );
}
