import { useEffect, useEffectEvent } from 'react';
import { THEMES } from '../themes/registry';
import type { ThemeId } from '../themes/types';

interface ShortcutHandlers {
  onTogglePalette: () => void;
  onRandomize: () => void;
  onSelectTheme: (id: ThemeId) => void;
}

const THEME_BY_KEY = new Map(THEMES.map((theme) => [theme.shortcutKey, theme.id]));
const NON_TEXT_INPUTS = new Set(['button', 'checkbox', 'color', 'radio', 'range', 'reset', 'submit']);

function acceptsText(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(target.type);
  return target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
}

/** Ctrl+K or Cmd+K for the palette, 1 to 8 for a theme, R for a random one. */
export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    const key = event.key.toLowerCase();

    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && key === 'k') {
      event.preventDefault();
      handlers.onTogglePalette();
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (acceptsText(event.target) || document.querySelector('dialog[open]')) return;

    const blurDockFocus = () => {
      if (document.activeElement instanceof HTMLElement && document.activeElement.closest('.dock-shell')) {
        document.activeElement.blur();
      }
    };

    const themeId = THEME_BY_KEY.get(key);
    if (themeId) {
      blurDockFocus();
      handlers.onSelectTheme(themeId);
    } else if (key === 'r') {
      blurDockFocus();
      handlers.onRandomize();
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
