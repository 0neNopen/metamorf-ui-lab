import { useEffect, useState, type RefObject } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/**
 * - `resting`: in place and visible, because nobody is heading for it
 * - `concealed`: hidden below the fold while the page scrolls towards it
 * - `arrived`: on screen, with its entrance playing or played
 */
export type Entrance = 'resting' | 'concealed' | 'arrived';

/** Pixels below the fold. Anything closer could be seen vanishing before it entered. */
const CLEARANCE = 28;
/** How often a concealed element checks whether the page has stopped, in milliseconds. */
const REST_CHECK = 250;

/** Pixels from the bottom of the viewport down to the top of an element. Negative once it is above that. */
const belowFold = (element: Element) => element.getBoundingClientRect().top - window.innerHeight;

/**
 * Drives scroll entrances without leaving blanks behind. An element is hidden only while the page
 * moves towards it, and comes back if the page stops short, so a print-out or a full-page capture is
 * complete at any time. `amount` is the share of the element that has to be visible to arrive.
 *
 * There is no scroll listener. A tripwire is laid just above the element, and the first movement
 * towards it crosses the wire.
 */
export function useEntrance(ref: RefObject<Element | null>, amount: number): Entrance {
  const [entrance, setEntrance] = useState<Entrance>('resting');
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion) return;
    let tripwire: IntersectionObserver | null = null;
    let restTimer = 0;

    const canHide = () => belowFold(element) > CLEARANCE;

    const arrive = () => {
      setEntrance('arrived');
      stop();
    };
    const arrival = new IntersectionObserver(([entry]) => entry.isIntersecting && arrive(), { threshold: amount });

    const layTripwire = () => {
      if (!canHide()) return;
      // An observer sees only what a clip-path leaves visible, so a figure in a card that has wiped
      // itself shut would never cross its own wire. It shares the card's, on the slot outside.
      const slot = element.closest('.surface-slot');
      const target = slot && belowFold(slot) > 0 ? slot : element;
      const reach = Math.floor(Math.min(belowFold(target) - 2, window.innerHeight));
      tripwire = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting || !canHide()) return;
          tripwire?.disconnect();
          setEntrance('concealed');
          restoreAtRest(belowFold(element));
        },
        { rootMargin: `0px 0px ${reach}px 0px` },
      );
      tripwire.observe(target);
    };

    const restoreAtRest = (previous: number) => {
      restTimer = window.setTimeout(() => {
        const distance = belowFold(element);
        if (distance !== previous) {
          restoreAtRest(distance);
        } else if (distance < 0 && element.getBoundingClientRect().bottom > 0) {
          arrive();
        } else {
          setEntrance('resting');
          layTripwire();
        }
      }, REST_CHECK);
    };

    const stop = () => {
      arrival.disconnect();
      tripwire?.disconnect();
      window.clearTimeout(restTimer);
    };

    arrival.observe(element);
    layTripwire();
    return stop;
  }, [ref, amount, reducedMotion]);

  return entrance;
}
