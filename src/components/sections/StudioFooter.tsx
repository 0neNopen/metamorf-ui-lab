import { originOf, useTheme } from '../../context/ThemeContext';
import { THEME_GROUPS, THEMES } from '../../themes/registry';
import { ThemeOption } from '../controls/ThemeOption';

const SHORTCUTS: readonly { keys: readonly string[]; action: string }[] = [
  { keys: ['1–8'], action: 'Jump to one of the first eight themes' },
  { keys: ['[', ']'], action: 'Step to the previous or next theme' },
  { keys: ['F'], action: 'Enter or exit full-screen 3D' },
  { keys: ['H'], action: 'Hide or show the 3D controls' },
  { keys: ['G'], action: 'Toggle the Museum Loupe' },
  { keys: ['R'], action: 'Pick a different theme at random' },
  { keys: ['M'], action: 'Turn interface sound on or off' },
  { keys: ['Ctrl+K', '⌘ K'], action: 'Search the collection' },
  { keys: ['Esc'], action: 'Close whatever is open' },
];

/** The index at the end of the page: what is on show, how to drive it, and the way to every other theme. */
export function StudioFooter() {
  const { theme: current, setTheme } = useTheme();

  return (
    <footer className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="reading-pane rule-t grid gap-x-10 gap-y-12 pt-10 md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="meta text-ink">05 / Index</p>
          <p className="title mt-4">{current.name}</p>
          <p className="mt-2 max-w-[46ch]">{current.tagline}</p>
          <p className="meta mt-4">
            {current.era}. {current.surfaceParadigm}.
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
          <h2 className="title">The collection</h2>
          <div className="mt-5 grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
            {THEME_GROUPS.map(({ category, themes }) => (
              <section key={category} data-scroll-anchor aria-label={`${category} themes`}>
                <h3 className="rule-b meta pb-2 text-ink">{category}</h3>
                <ul className="mt-1.5">
                  {themes.map((theme) => (
                    <li key={theme.id}>
                      <button
                        type="button"
                        className="option"
                        aria-current={theme.id === current.id}
                        onClick={(event) => setTheme(theme.id, originOf(event))}
                      >
                        <ThemeOption theme={theme} detail={theme.era} onShow={theme.id === current.id} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>

      <p className="reading-pane rule-t meta mt-12 flex flex-wrap justify-between gap-x-6 gap-y-1 pt-5">
        <span>METAMORF // LAB</span>
        <span>
          {THEMES.length} themes on show in {THEME_GROUPS.length} categories
        </span>
      </p>
    </footer>
  );
}
