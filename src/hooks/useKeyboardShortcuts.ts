import { useEffect, useEffectEvent } from 'react';
import { THEMES } from '../themes/registry';
import type { ThemeId } from '../themes/types';

interface ShortcutHandlers {
  loupeActive: boolean;
  onToggleLoupe: () => void;
  expanded: boolean;
  onToggleStage: () => void;
  onToggleHud: () => void;
  onTogglePalette: () => void;
  onRandomize: () => void;
  onSelectTheme: (id: ThemeId) => void;
  onStepTheme: (step: 1 | -1) => void;
  onToggleSound: () => void;
}

const THEME_BY_KEY = new Map(
  THEMES.flatMap(({ shortcutKey, id }) => (shortcutKey === null ? [] : [[shortcutKey, id] as const])),
);
const STEP_BY_KEY = new Map<string, 1 | -1>([
  ['[', -1],
  [']', 1],
]);
const NON_TEXT_INPUTS = new Set(['button', 'checkbox', 'color', 'radio', 'range', 'reset', 'submit']);

function acceptsText(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(target.type);
  return target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    const key = event.key.toLowerCase();

    if (!handlers.expanded && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && key === 'k') {
      event.preventDefault();
      handlers.onTogglePalette();
      return;
    }

    // Many keyboards type brackets with AltGr or Option, which report as Ctrl and Alt.
    const step = STEP_BY_KEY.get(key);
    const composed = step !== undefined && event.altKey && !event.metaKey;
    if ((event.ctrlKey || event.metaKey || event.altKey) && !composed) return;
    if (document.querySelector('dialog.modal[open]')) return;
    if (!handlers.expanded && handlers.loupeActive && key === 'escape') {
      handlers.onToggleLoupe();
      return;
    }
    const picker = handlers.expanded && event.target instanceof HTMLSelectElement;
    if (acceptsText(event.target) && !picker) return;
    // The closed partner picker can keep focus after a choice. Suppress its typeahead only
    // for the museum shortcuts, so a single keystroke cannot change both exhibits.
    if (picker && (THEME_BY_KEY.has(key) || step || key === 'r' || key === 'm')) event.preventDefault();

    if (key === 'g' && !handlers.expanded) {
      event.preventDefault();
      handlers.onToggleLoupe();
      return;
    }

    if (key === 'f' || (handlers.expanded && key === 'h')) {
      event.preventDefault();
      if (key === 'f') handlers.onToggleStage();
      else handlers.onToggleHud();
      return;
    }

    const blurDockFocus = () => {
      if (document.activeElement instanceof HTMLElement && document.activeElement.closest('.dock-shell')) {
        document.activeElement.blur();
      }
    };

    const themeId = THEME_BY_KEY.get(key);
    if (themeId) {
      blurDockFocus();
      handlers.onSelectTheme(themeId);
    } else if (step !== undefined) {
      blurDockFocus();
      handlers.onStepTheme(step);
    } else if (key === 'r') {
      blurDockFocus();
      handlers.onRandomize();
    } else if (key === 'm') {
      handlers.onToggleSound();
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
