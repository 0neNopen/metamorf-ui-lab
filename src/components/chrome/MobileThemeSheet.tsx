import { Search, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { originOf, useTheme } from '../../context/ThemeContext';
import { describeMatch, searchByCategory } from '../../themes/search';
import { SwatchDots } from '../controls/SwatchDots';
import { ThemeOption } from '../controls/ThemeOption';
import { ThemeButton } from '../motion/ThemeButton';
import { Modal } from './Modal';

/** Theme switcher below 768px: a compact pill that opens a bottom sheet with all themes by category. */
export function MobileThemeSheet() {
  const { theme: current, effectiveTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="mobile-switch pointer-events-none fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:hidden">
        <button
          type="button"
          className="dock-shell pointer-events-auto min-h-12 items-center"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <span className="flex items-center gap-2.5 px-4 text-sm font-semibold">
            <SwatchDots colors={effectiveTheme.swatches} />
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
        {/* Mounted per opening, so each search starts empty. */}
        {open && <SheetBody onClose={() => setOpen(false)} />}
      </Modal>
    </>
  );
}

function SheetBody({ onClose }: { onClose: () => void }) {
  const { theme: current, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const groups = useMemo(() => searchByCategory(query), [query]);
  const id = useId();

  return (
    // A fixed height keeps the results above the on-screen keyboard, however few there are.
    <div className="modal-panel flex h-[84dvh] flex-col">
      <div className="flex flex-none items-center justify-between gap-4 pt-2 ps-5 pe-3">
        <h2 className="title">Switch theme</h2>
        <ThemeButton variant="secondary" iconOnly aria-label="Close" onClick={onClose}>
          <X size={18} strokeWidth={2.25} aria-hidden="true" />
        </ThemeButton>
      </div>
      <div className="rule-b flex flex-none items-center gap-3 px-5">
        <Search aria-hidden="true" size={18} strokeWidth={2.25} className="flex-none text-soft" />
        <input
          type="search"
          aria-label="Search themes by name, category, era or trait"
          autoComplete="off"
          spellCheck={false}
          placeholder="Name, era or category"
          className="field-input px-0"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </div>
      <div
        data-lenis-prevent
        className="flex-1 overflow-y-auto overscroll-contain p-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      >
        {groups.map(({ category, matches }) => (
          <section key={category} aria-labelledby={`${id}-${category}`}>
            <h3 id={`${id}-${category}`} className="option-heading meta">
              {category}
            </h3>
            <ul>
              {matches.map((match) => {
                const { theme } = match;
                const active = theme.id === current.id;
                return (
                  <li key={theme.id}>
                    <button
                      type="button"
                      className="option"
                      aria-current={active}
                      onClick={(event) => {
                        onClose();
                        setTheme(theme.id, originOf(event));
                      }}
                    >
                      <ThemeOption theme={theme} detail={describeMatch(match)} onShow={active} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {groups.length === 0 && (
          <p role="status" className="p-4 text-soft">
            Nothing in the collection matches “{query}”. Try a material such as glass, paper or amber.
          </p>
        )}
      </div>
    </div>
  );
}
