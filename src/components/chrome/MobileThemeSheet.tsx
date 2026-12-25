import { X } from 'lucide-react';
import { useState } from 'react';
import { originOf, useTheme } from '../../context/ThemeContext';
import { THEMES } from '../../themes/registry';
import { SwatchDots } from '../controls/SwatchDots';
import { ThemeOption } from '../controls/ThemeOption';
import { ThemeButton } from '../motion/ThemeButton';
import { Modal } from './Modal';

/** Theme switcher below 768px: a compact pill that opens a bottom sheet with all themes. */
export function MobileThemeSheet() {
  const { theme: current, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:hidden">
        <button
          type="button"
          className="dock-shell pointer-events-auto min-h-12 items-center"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <span className="flex items-center gap-2.5 px-4 text-sm font-semibold">
            <SwatchDots colors={current.swatches} />
            {current.shortName}
          </span>
          <span className="dock-face min-h-11 flex-none bg-(--select-bg) px-4 text-(--select-ink)">
            <span>
              Switch<span className="sr-only"> theme</span>
            </span>
          </span>
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} label="Switch theme" className="modal-sheet">
        <div className="modal-panel flex max-h-[84dvh] flex-col">
          <div className="rule-b flex flex-none items-center justify-between gap-4 py-2 ps-5 pe-3">
            <h2 className="title">Switch theme</h2>
            <ThemeButton variant="secondary" iconOnly aria-label="Close" onClick={() => setOpen(false)}>
              <X size={18} strokeWidth={2.25} aria-hidden="true" />
            </ThemeButton>
          </div>
          <ul
            data-lenis-prevent
            className="overflow-y-auto overscroll-contain p-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
          >
            {THEMES.map((theme) => {
              const active = theme.id === current.id;
              return (
                <li key={theme.id}>
                  <button
                    type="button"
                    className="option"
                    aria-current={active}
                    onClick={(event) => {
                      setOpen(false);
                      setTheme(theme.id, originOf(event));
                    }}
                  >
                    <ThemeOption theme={theme} detail={theme.era} onShow={active} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Modal>
    </>
  );
}
