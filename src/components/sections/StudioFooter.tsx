import { useTheme } from '../../context/ThemeContext';
import { PLANNED_THEMES, THEMES } from '../../themes/registry';

const SHORTCUTS: readonly { keys: readonly string[]; action: string }[] = [
  { keys: [`${THEMES[0].shortcutKey} to ${THEMES[THEMES.length - 1].shortcutKey}`], action: 'Jump to a theme' },
  { keys: ['R'], action: 'Pick a different theme at random' },
  { keys: ['Ctrl K', '⌘ K'], action: 'Search the collection' },
  { keys: ['Esc'], action: 'Close whatever is open' },
];

/** Zone 4: what is on show, how to drive it, and what is planned next. */
export function StudioFooter() {
  const { theme } = useTheme();

  return (
    <footer className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rule-t grid gap-x-10 gap-y-12 pt-10 md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="meta text-ink">04 / Index</p>
          <p className="title mt-4">{theme.name}</p>
          <p className="mt-2 max-w-[46ch]">{theme.tagline}</p>
          <p className="meta mt-4">
            {theme.era}. {theme.surfaceParadigm}.
          </p>
        </div>

        <div className="lg:col-span-7">
          <h2 className="title">Keyboard</h2>
          <dl className="rule-b mt-4">
            {SHORTCUTS.map(({ keys, action }) => (
              <div key={action} className="rule-t flex items-center justify-between gap-6 py-2.5">
                <dt className="flex flex-none gap-2">
                  {keys.map((key) => (
                    <kbd key={key} className="kbd">
                      {key}
                    </kbd>
                  ))}
                </dt>
                <dd className="text-end text-[0.9375rem]">{action}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-12">
          <h2 className="title">Planned for phase 2</h2>
          <p className="mt-2 max-w-[60ch] text-soft">
            Not built yet. Each one will arrive as a registry entry, a token block and a sculpture.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {PLANNED_THEMES.map((name) => (
              <li key={name} aria-disabled="true" className="planned-tag">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="rule-t meta mt-12 flex flex-wrap justify-between gap-x-6 gap-y-1 pt-5">
        <span>METAMORF // LAB</span>
        <span>
          Phase 1, {THEMES.length} themes on show, {PLANNED_THEMES.length} planned
        </span>
      </p>
    </footer>
  );
}
