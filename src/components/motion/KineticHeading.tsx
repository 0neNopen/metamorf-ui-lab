import { motion, steps, type TargetAndTransition, type Transition } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useEntrance } from '../../hooks/useEntrance';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { HeadingMode } from '../../themes/types';

interface HeadingStyle {
  split: 'word' | 'char';
  /** Seconds between units. */
  stagger: number;
  /** Where a unit starts. A function sends neighbours in from different sides. */
  from: TargetAndTransition | ((index: number) => TargetAndTransition);
  /** Overrides the theme's reveal transition when a unit must simply appear. */
  transition?: Transition;
  /** Hide the unit behind its own line box while it travels. */
  masked?: boolean;
  /** The unit is uncovered by a clip that starts in `from`, and loses it once it is fully open. */
  clipped?: boolean;
}

/** Cards slotted in by hand: one from the left, one from above, one from the right. */
const ASSEMBLY = [{ x: -44 }, { y: -40 }, { x: 44 }] as const;

const HEADING_STYLES: Record<HeadingMode, HeadingStyle> = {
  wipe: { split: 'word', stagger: 0.09, from: { y: '112%' }, masked: true },
  slam: { split: 'word', stagger: 0.06, from: { opacity: 0, x: -16, y: -10 } },
  drift: { split: 'word', stagger: 0.07, from: { opacity: 0, y: 28 } },
  bounce: { split: 'char', stagger: 0.022, from: { opacity: 0, y: 30, scale: 0.6 } },
  decode: { split: 'word', stagger: 0, from: {} },
  step: { split: 'char', stagger: 0.03, from: { opacity: 0, y: 12 }, transition: { duration: 0 } },
  lift: { split: 'word', stagger: 0.08, from: { opacity: 0, y: 22, rotate: 3 } },
  type: { split: 'char', stagger: 0.04, from: { opacity: 0 }, transition: { duration: 0 } },
  detent: { split: 'char', stagger: 0.018, from: { y: '-110%' }, masked: true },
  emerge: { split: 'word', stagger: 0.07, from: { opacity: 0, scale: 0.92 } },
  slide: { split: 'word', stagger: 0.045, from: { x: '-104%' }, masked: true },
  rise: { split: 'word', stagger: 0.05, from: { opacity: 0, y: 44, scale: 0.88 } },
  assemble: { split: 'word', stagger: 0.08, from: (index) => ({ opacity: 0, ...ASSEMBLY[index % ASSEMBLY.length] }) },
  draft: { split: 'word', stagger: 0.13, from: { clipPath: 'inset(-20% 100% -20% 0%)' }, clipped: true },
  register: {
    split: 'word',
    stagger: 0.06,
    from: { opacity: 0, x: 7, y: -6 },
    transition: { duration: 0.18, ease: steps(2) },
  },
  unfold: { split: 'word', stagger: 0.12, from: { clipPath: 'inset(-20% 50% -20% 50%)' }, clipped: true },
};

const UNIT_IN_PLACE = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 };
const CLIP_LIFTED = { clipPath: 'inset(-20% 0% -20% 0%)', transitionEnd: { clipPath: 'none' } };

// Padding keeps descenders inside the mask. The negative margin cancels its height.
const MASK = '-my-[0.16em] inline-block overflow-clip py-[0.16em]';

const DECODE_GLYPHS = 'ABCDEFGHKLMNPRSTUVXYZ0123456789/';
const DECODE_MS_PER_CHAR = 38;

/**
 * Settles left to right out of cycling glyphs. The finished word stays in the layout, invisible, so
 * the line never reflows while the glyphs change width.
 */
function DecodedWord({ text, delay, active }: { text: string; delay: number; active: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !active) return;
    const start = performance.now() + delay;
    let frame = 0;
    const tick = (now: number) => {
      const settled = Math.floor((now - start) / DECODE_MS_PER_CHAR);
      if (settled >= text.length) {
        node.textContent = text;
        return;
      }
      const spin = Math.floor(now / 45);
      node.textContent = Array.from(text, (char, index) =>
        index < settled ? char : DECODE_GLYPHS[(index * 7 + spin) % DECODE_GLYPHS.length],
      ).join('');
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = text;
    };
  }, [text, delay, active]);

  return (
    <span className="relative inline-block">
      <span className="invisible">{text}</span>
      <span ref={ref} className="absolute inset-0 whitespace-nowrap">
        {text}
      </span>
    </span>
  );
}

interface KineticHeadingProps {
  as: 'h1' | 'h2';
  text: string;
  className?: string;
}

/** A headline that arrives the way the active theme moves: wiped, slammed, decoded, typed. */
export function KineticHeading({ as, text, className = '' }: KineticHeadingProps) {
  const { theme, effectiveTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  const scrolled = useEntrance(ref, 0.4);
  // The headline of the page is on screen from the start, so it plays as soon as it loads.
  const entrance = as === 'h1' ? 'arrived' : scrolled;

  const mode = effectiveTheme.motion.heading;
  const style = HEADING_STYLES[mode];
  const Heading = as === 'h1' ? motion.h1 : motion.h2;
  const place = { ...UNIT_IN_PLACE, ...(style.clipped && CLIP_LIFTED) };
  const unitAt = (index: number) => ({
    resting: { ...place, transition: { duration: 0 } },
    concealed: { ...(typeof style.from === 'function' ? style.from(index) : style.from), transition: { duration: 0 } },
    arrived: { ...place, transition: style.transition ?? effectiveTheme.motion.revealTransition },
  });

  return (
    <Heading
      // Remounting replays the entrance in the new theme's own manner.
      key={`${theme.id} ${mode}`}
      ref={ref}
      aria-label={text}
      className={className}
      initial={entrance === 'arrived' && !reducedMotion ? 'concealed' : 'resting'}
      animate={entrance}
      variants={{ resting: {}, concealed: {}, arrived: { transition: { staggerChildren: style.stagger } } }}
    >
      <span aria-hidden="true" className="cursor-end">
        {text.split(' ').map((word, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 && ' '}
            {mode === 'decode' ? (
              <DecodedWord text={word} delay={wordIndex * 110} active={entrance === 'arrived' && !reducedMotion} />
            ) : style.split === 'word' ? (
              <span className={style.masked ? MASK : 'inline-block'}>
                <motion.span className="inline-block" variants={unitAt(wordIndex)}>
                  {word}
                </motion.span>
              </span>
            ) : (
              <span className={`whitespace-nowrap ${style.masked ? MASK : 'inline-block'}`}>
                {Array.from(word, (char, charIndex) => (
                  <motion.span key={charIndex} className="inline-block" variants={unitAt(charIndex)}>
                    {char}
                  </motion.span>
                ))}
              </span>
            )}
          </span>
        ))}
      </span>
    </Heading>
  );
}
