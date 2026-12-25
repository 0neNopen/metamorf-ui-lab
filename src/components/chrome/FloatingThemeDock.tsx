import { motion } from 'motion/react';
import { originOf, useTheme } from '../../context/ThemeContext';
import { THEMES } from '../../themes/registry';
import { SwatchDots } from '../controls/SwatchDots';

/** Theme switcher for 768px and up. MobileThemeSheet covers everything narrower. */
export function FloatingThemeDock() {
  const { theme: current, setTheme } = useTheme();
  const { motion: profile } = current;

  return (
    <nav
      aria-label="Theme dock"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-3 md:flex"
    >
      <ul className="dock-shell pointer-events-auto">
        {THEMES.map((theme) => (
          <li key={theme.id} className="dock-item">
            <motion.button
              type="button"
              className="dock-button"
              aria-current={theme.id === current.id}
              // Starts with the visible label, so voice control can press what it reads.
              aria-label={`${theme.shortcutKey} ${theme.shortName}, ${theme.name}`}
              aria-keyshortcuts={theme.shortcutKey}
              whileHover="buttonHover"
              whileTap="buttonPress"
              onClick={(event) => setTheme(theme.id, originOf(event))}
            >
              <motion.span
                className="dock-face"
                variants={{ buttonHover: profile.buttonHover, buttonPress: profile.buttonPress }}
                transition={profile.transition}
              >
                <SwatchDots colors={theme.swatches} />
                <span>
                  {theme.shortcutKey} {theme.shortName}
                </span>
              </motion.span>
            </motion.button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
