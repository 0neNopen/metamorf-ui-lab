import { ChevronDown } from 'lucide-react';
import { useId } from 'react';
import { getTheme, isThemeId, THEME_GROUPS } from '../../themes/registry';
import type { ThemeId } from '../../themes/types';
import { SwatchDots } from './SwatchDots';

interface ThemeSelectProps {
  label: string;
  value: ThemeId;
  /** Also passes the select, for effects that start where the choice was made. */
  onChange: (id: ThemeId, select: HTMLSelectElement) => void;
}

/** A native select over the whole collection by category, which brings type-ahead and the phone's own picker. */
export function ThemeSelect({ label, value, onChange }: ThemeSelectProps) {
  const id = useId();
  const selected = getTheme(value);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="meta mb-1.5 block">
        {label}
      </label>
      <div className="field-box relative ps-3.5">
        <SwatchDots colors={selected.swatches} />
        <select
          id={id}
          title={selected.name}
          className="field-input select-input"
          value={value}
          onChange={({ currentTarget }) => {
            if (isThemeId(currentTarget.value)) onChange(currentTarget.value, currentTarget);
          }}
        >
          {THEME_GROUPS.map(({ category, themes }) => (
            <optgroup key={category} label={category}>
              {themes.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <ChevronDown
          size={18}
          strokeWidth={2.25}
          aria-hidden="true"
          className="pointer-events-none absolute end-3.5 flex-none"
        />
      </div>
    </div>
  );
}
