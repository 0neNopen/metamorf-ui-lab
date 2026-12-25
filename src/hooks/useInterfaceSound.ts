import { useEffect, useRef } from 'react';
import { useStudioSettings } from '../context/StudioSettingsContext';
import { enableSound, hasSoundedSince, playSound } from '../lib/sound';
import { getTheme, isThemeId } from '../themes/registry';
import type { SoundProfile } from '../themes/types';

/** Controls that click when pressed. */
const PRESSABLE = '.btn, .switch, .segment';

/** What an element sounds like is a matter of what it is made of, so a borrowed surface brings its sound. */
function soundOf(element: Element): SoundProfile | null {
  const scope = element.closest<HTMLElement>('[data-theme]');
  const id = scope?.dataset.surface ?? scope?.dataset.theme;
  return isThemeId(id) ? getTheme(id).soundProfile : null;
}

function tap(element: Element): void {
  const profile = soundOf(element);
  if (profile) playSound(profile, 'tap');
}

/**
 * Turns the synthesiser on and off with the setting, and gives every press in the interface its
 * click. One listener on the window covers the page, and hears a press after the control itself has
 * dealt with it, so a press that changed the theme keeps to the theme's own signature.
 */
export function useInterfaceSound(): void {
  const { sound } = useStudioSettings().settings;
  const wasOn = useRef(sound);

  useEffect(() => {
    enableSound(sound);
    // The switch that turns sound on is the first to be heard.
    if (sound && !wasOn.current) tap(document.documentElement);
    wasOn.current = sound;
    if (!sound) return;

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || hasSoundedSince(event)) return;
      const control = event.target.closest(PRESSABLE);
      // A label passes its click on to the input inside it, which then reports a click of its own.
      if (!control || (control instanceof HTMLLabelElement && !(event.target instanceof HTMLInputElement))) return;
      tap(control);
    };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [sound]);
}
