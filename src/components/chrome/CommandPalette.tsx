import { Search } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { originOf, useTheme, type RippleOrigin } from '../../context/ThemeContext';
import { describeMatch, searchByCategory } from '../../themes/search';
import type { ThemeId } from '../../themes/types';
import { ThemeOption } from '../controls/ThemeOption';
import { Modal } from './Modal';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  return (
    <Modal open={open} onClose={onClose} label="Find a theme" className="modal-palette">
      {/* Mounted per opening, so each search starts empty. */}
      {open && <PaletteBody onClose={onClose} />}
    </Modal>
  );
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const { theme: current, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const groups = useMemo(() => searchByCategory(query), [query]);
  const matches = useMemo(() => groups.flatMap((group) => group.matches), [groups]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, query]);

  const choose = (themeId: ThemeId, origin?: RippleOrigin) => {
    onClose();
    setTheme(themeId, origin);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const count = matches.length;
    if (count === 0) return;
    if (event.key === 'ArrowDown') setActiveIndex((index) => (index + 1) % count);
    else if (event.key === 'ArrowUp') setActiveIndex((index) => (index - 1 + count) % count);
    else if (event.key === 'Home') setActiveIndex(0);
    else if (event.key === 'End') setActiveIndex(count - 1);
    else if (event.key === 'Enter') choose(matches[activeIndex].theme.id);
    else return;
    event.preventDefault();
  };

  return (
    <div className="modal-panel overflow-hidden">
      <div className="rule-b flex items-center gap-3 px-5">
        <Search aria-hidden="true" size={18} strokeWidth={2.25} className="flex-none text-soft" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={matches.length > 0 ? `${id}-${activeIndex}` : undefined}
          aria-label="Search themes by name, category, era or trait"
          autoComplete="off"
          spellCheck={false}
          placeholder="Name, category, era or trait"
          className="field-input h-14 px-0"
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
        />
        <button type="button" className="kbd h-11 min-w-11 border-0" onClick={onClose}>
          <span className="max-sm:hidden">Esc</span>
          <span className="sm:hidden">Close</span>
        </button>
      </div>

      <div
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label="Themes"
        data-lenis-prevent
        className="max-h-[min(26rem,52vh)] overflow-y-auto p-2"
      >
        {groups.map((group) => (
          <div key={group.category} role="group" aria-labelledby={`${id}-${group.category}`}>
            <p id={`${id}-${group.category}`} role="presentation" className="option-heading meta">
              {group.category}
            </p>
            {group.matches.map((match) => {
              const { theme } = match;
              const index = matches.indexOf(match);
              return (
                <div
                  key={theme.id}
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className="option"
                  onPointerMove={() => setActiveIndex(index)}
                  onClick={(event) => choose(theme.id, originOf(event))}
                >
                  <ThemeOption theme={theme} detail={describeMatch(match)} onShow={theme.id === current.id} />
                  {/* Phones have no number keys, and the longest names need the room. */}
                  {theme.shortcutKey !== null && (
                    <span className="kbd max-sm:hidden" aria-label={`Shortcut ${theme.shortcutKey}`}>
                      {theme.shortcutKey}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {matches.length === 0 && (
        <p role="status" className="px-5 pb-6 text-soft">
          Nothing in the collection matches “{query}”. Try a material such as glass, paper or amber.
        </p>
      )}

      <p className="rule-t meta px-5 py-3 max-sm:hidden">Arrow keys move, Enter applies, Esc closes</p>
    </div>
  );
}
