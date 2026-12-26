import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, type PanInfo } from 'motion/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { DECK_NOTES, type StressProps } from '../../data/stress';
import { playSound } from '../../lib/sound';
import { ThemeButton } from '../motion/ThemeButton';
import { ThemeCard } from '../motion/ThemeCard';

/** Pixels of drag, or pixels per second of flick, that count as a deal. */
const DRAG_DISTANCE = 70;
const DRAG_SPEED = 450;

/** A four-card stack about the active theme. Drag, click, arrow keys and buttons all deal cards. */
export function AnatomyDeckWidget({ stressMode }: StressProps) {
  const { theme, effectiveTheme } = useTheme();
  const { deck, transition } = effectiveTheme.motion;
  const cards = theme.anatomyCards;
  const [front, setFront] = useState(0);
  /** A drag that ends over the card is followed by a click, which must not deal a second time. */
  const draggedRef = useRef(false);

  const deal = (offset: number) => {
    playSound(effectiveTheme.soundProfile, 'tap');
    setFront((index) => (index + offset + cards.length) % cards.length);
  };

  const onDragEnd = (_event: unknown, { offset, velocity }: PanInfo) => {
    if (Math.abs(offset.x) < DRAG_DISTANCE && Math.abs(velocity.x) < DRAG_SPEED) return;
    deal(offset.x < 0 ? 1 : -1);
  };

  const onClick = () => {
    if (!draggedRef.current) deal(1);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') deal(1);
    else if (event.key === 'ArrowLeft') deal(-1);
    else return;
    event.preventDefault();
  };

  // The stack fans out behind the front card, so reserve the room its lowest card needs. One degree
  // of turn swings the corners about 4px, or up to 7px on the taller stress specimens.
  const depth = cards.length - 1;
  const swing = Math.abs(deck.rotate) * depth * (stressMode === 'normal' ? 4 : 7);
  const fan = {
    paddingInlineEnd: Math.max(0, deck.x) * depth + swing,
    paddingBlockStart: Math.max(0, -deck.y) * depth,
    paddingBlockEnd: Math.max(0, deck.y) * depth + swing + 8,
  };

  return (
    <ThemeCard index="C" title="Anatomy deck" note={theme.shortName} className="lg:col-span-5">
      <div
        role="group"
        tabIndex={0}
        aria-roledescription="card stack"
        aria-label={`Anatomy of ${theme.name}`}
        className="grid flex-1"
        style={fan}
        onKeyDown={onKeyDown}
      >
        {cards.map((card, index) => {
          const level = (index - front + cards.length) % cards.length;
          const isFront = level === 0;
          return (
            <motion.article
              key={card.category}
              aria-hidden={!isFront}
              className="deck-card"
              data-front={isFront}
              // Cards that shrink with depth do it from their lower edge, so each shows an equal lip.
              style={{ originY: deck.scale > 0 ? 1 : 0.5 }}
              initial={false}
              animate={{
                x: level * deck.x,
                y: level * deck.y,
                rotate: level * deck.rotate * (level % 2 === 0 ? -1 : 1),
                scale: 1 - level * deck.scale,
                zIndex: cards.length - level,
              }}
              transition={{ ...transition, zIndex: { duration: 0 } }}
              drag={isFront ? 'x' : false}
              dragSnapToOrigin
              dragElastic={0.7}
              dragConstraints={{ left: 0, right: 0 }}
              onPointerDown={() => {
                draggedRef.current = false;
              }}
              onDragStart={() => {
                draggedRef.current = true;
              }}
              onDragEnd={onDragEnd}
              // Not onTap: that would make every card a tab stop, including the ones at the back.
              onClick={isFront ? onClick : undefined}
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="meta">{card.category}</span>
                <span className="meta">
                  {card.index} / {String(cards.length).padStart(2, '0')}
                </span>
              </div>
              <h4 className="title mt-5 text-[calc(1.625rem*var(--title-scale))]!">{card.title}</h4>
              <p className="mt-3 max-w-[58ch] pb-5 text-[0.9375rem] leading-relaxed">{card.summary}</p>
              {stressMode === 'long-copy' && (
                <p className="pb-5 text-[0.9375rem] leading-relaxed">{DECK_NOTES[stressMode][index]}</p>
              )}
              {stressMode === 'error-storm' && (
                <p className="stress-alert mb-5">Proof on hold. {DECK_NOTES[stressMode][index]}</p>
              )}
              {stressMode === 'dense-data' && (
                <dl className="meta mb-4">
                  {cards.filter(other => other !== card).map(({ category, metricLabel, metricValue }) => (
                    <div key={category} className="rule-t flex justify-between gap-2 py-1">
                      <dt>{metricLabel}</dt><dd className="text-end text-ink">{metricValue}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="rule-t mt-auto flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-4">
                <span className="meta">{card.metricLabel}</span>
                <span className="figure text-xl">{card.metricValue}</span>
              </p>
            </motion.article>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="meta" aria-live="polite">
          Card {front + 1} of {cards.length}, {cards[front].category.toLowerCase()}
        </p>
        <div className="flex gap-3">
          <ThemeButton variant="secondary" iconOnly aria-label="Previous card" onClick={() => deal(-1)}>
            <ChevronLeft size={20} strokeWidth={2.25} aria-hidden="true" />
          </ThemeButton>
          <ThemeButton variant="secondary" iconOnly aria-label="Next card" onClick={() => deal(1)}>
            <ChevronRight size={20} strokeWidth={2.25} aria-hidden="true" />
          </ThemeButton>
        </div>
      </div>
    </ThemeCard>
  );
}
