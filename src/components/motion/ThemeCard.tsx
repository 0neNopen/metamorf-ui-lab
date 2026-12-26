import { motion } from 'motion/react';
import { useId, useRef, type ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useEntrance } from '../../hooks/useEntrance';
import { RESTING_POSE } from '../../themes/registry';

interface ThemeCardProps {
  index: string;
  title: string;
  note: string;
  className?: string;
  children: ReactNode;
}

/**
 * The surface every widget sits on, in three layers. The slot never moves: it is what the browser
 * observes and hovers. The reveal happens inside it, because an observer measures what a clip-path
 * leaves visible, and a slot that wiped itself shut would never count as in view. The surface moves
 * on hover, so a card that hops away from the pointer cannot flicker.
 */
export function ThemeCard({ index, title, note, className = '', children }: ThemeCardProps) {
  const { motion: profile } = useTheme().effectiveTheme;
  const headingId = useId();
  const slotRef = useRef<HTMLElement>(null);
  const entrance = useEntrance(slotRef, 0.12);

  return (
    <motion.section
      ref={slotRef}
      aria-labelledby={headingId}
      data-scroll-anchor
      className={`surface-slot ${className}`}
      initial={false}
      animate={entrance}
      whileHover="cardHover"
    >
      <motion.div
        className="h-full"
        variants={{
          resting: { ...RESTING_POSE, transition: { duration: 0 }, transitionEnd: { clipPath: 'none' } },
          concealed: { ...profile.revealFrom, transition: { duration: 0 } },
          arrived: {
            ...RESTING_POSE,
            transition: profile.revealTransition,
            transitionEnd: { clipPath: 'none' },
          },
        }}
      >
        <motion.div className="surface" variants={{ cardHover: profile.cardHover }} transition={profile.transition}>
          <header className="surface-head">
            <span className="index-tag meta">{index}</span>
            <h3 id={headingId} className="title">
              {title}
            </h3>
            <span className="meta ms-auto">{note}</span>
          </header>
          <div className="surface-body">{children}</div>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
