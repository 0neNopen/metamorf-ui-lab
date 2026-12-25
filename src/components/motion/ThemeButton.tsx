import { motion, type HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface FaceProps {
  /** `accent` is for icon-only controls. See the contrast note in globals.css. */
  variant?: 'primary' | 'secondary' | 'accent';
  iconOnly?: boolean;
  children: ReactNode;
}

type ThemeButtonProps = FaceProps & Omit<HTMLMotionProps<'button'>, keyof FaceProps>;
type ThemeLinkProps = FaceProps & Omit<HTMLMotionProps<'a'>, keyof FaceProps>;

function ButtonFace({ iconOnly, children }: Pick<FaceProps, 'iconOnly' | 'children'>) {
  const { motion: profile } = useTheme().effectiveTheme;
  return (
    <motion.span
      className="btn-face"
      variants={{ buttonHover: profile.buttonHover, buttonPress: profile.buttonPress }}
      transition={profile.transition}
    >
      {iconOnly ? children : <span className="btn-label inline-flex items-center gap-2">{children}</span>}
    </motion.span>
  );
}

/** A button whose hover travel, press depth and easing all come from the motion on show. */
export function ThemeButton({
  variant = 'primary',
  iconOnly = false,
  className = '',
  children,
  ...props
}: ThemeButtonProps) {
  return (
    <motion.button
      type="button"
      {...props}
      className={`btn ${className}`}
      data-variant={variant}
      data-icon-only={iconOnly}
      whileHover="buttonHover"
      whileTap="buttonPress"
    >
      <ButtonFace iconOnly={iconOnly}>{children}</ButtonFace>
    </motion.button>
  );
}

export function ThemeLink({
  variant = 'primary',
  iconOnly = false,
  className = '',
  children,
  ...props
}: ThemeLinkProps) {
  return (
    <motion.a
      {...props}
      className={`btn ${className}`}
      data-variant={variant}
      data-icon-only={iconOnly}
      whileHover="buttonHover"
      whileTap="buttonPress"
    >
      <ButtonFace iconOnly={iconOnly}>{children}</ButtonFace>
    </motion.a>
  );
}
