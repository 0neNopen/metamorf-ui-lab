import { Check } from 'lucide-react';
import { Fragment } from 'react';
import type { ThemeDefinition } from '../../themes/types';
import { SwatchDots } from './SwatchDots';

interface ThemeOptionProps {
  theme: ThemeDefinition;
  /** The line under the name. */
  detail: string;
  onShow: boolean;
}

/** The contents of one row, shared by the command palette and the mobile sheet. */
export function ThemeOption({ theme, detail, onShow }: ThemeOptionProps) {
  return (
    <>
      <SwatchDots colors={theme.swatches} />
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold text-balance">
          {/* Long names wrap between words only, so "16-Bit" never splits at its hyphen. */}
          {theme.name.split(' ').map((word, index) => (
            <Fragment key={index}>
              {index > 0 && ' '}
              <span className="whitespace-nowrap">{word}</span>
            </Fragment>
          ))}
        </span>
        <span className="meta block">{detail}</span>
      </span>
      {onShow && (
        <>
          <Check size={18} strokeWidth={2.5} aria-hidden="true" className="flex-none" />
          <span className="sr-only">On show</span>
        </>
      )}
    </>
  );
}
