import Lenis from 'lenis';
import { useEffect, useMemo, useRef, type RefObject } from 'react';

/** Scroll state for the render loop. Written on scroll, read in useFrame, never rendered. */
export interface ScrollBridge {
  /** 0 at the top of the page, 1 at the bottom. */
  scrollProgressRef: RefObject<number>;
  /** Pixels per frame, signed. */
  scrollVelocityRef: RefObject<number>;
  /** Distance scrolled in viewport heights, so the hero's choreography ignores page length. */
  scrollViewportsRef: RefObject<number>;
}

let activeLenis: Lenis | null = null;

export function useLenisScroll(reducedMotion: boolean): ScrollBridge {
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const scrollViewportsRef = useRef(0);

  useEffect(() => {
    const write = (scroll: number, limit: number, velocity: number) => {
      scrollProgressRef.current = limit > 0 ? scroll / limit : 0;
      scrollVelocityRef.current = velocity;
      scrollViewportsRef.current = scroll / window.innerHeight;
    };

    if (reducedMotion) {
      const onScroll = () => {
        write(window.scrollY, document.documentElement.scrollHeight - window.innerHeight, 0);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11 });
    activeLenis = lenis;
    lenis.on('scroll', ({ scroll, limit, velocity }) => write(scroll, limit, velocity));
    write(lenis.scroll, lenis.limit, 0);

    // Lenis measures an anchor from where it last saw the page. When focusing a link has scrolled the
    // page natively in the same frame, that is out of date and the jump would overshoot.
    const syncBeforeAnchor = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) lenis.reset();
    };
    window.addEventListener('click', syncBeforeAnchor, { capture: true });

    return () => {
      window.removeEventListener('click', syncBeforeAnchor, { capture: true });
      lenis.destroy();
      activeLenis = null;
    };
  }, [reducedMotion]);

  return useMemo(() => ({ scrollProgressRef, scrollVelocityRef, scrollViewportsRef }), []);
}

/** Holds the page still while a sheet or palette is open. */
export function setScrollLocked(locked: boolean): void {
  if (locked) activeLenis?.stop();
  else activeLenis?.start();
}

/** What the visitor is looking at: the control in use, or else the block at the middle of the screen. */
function findScrollAnchor(): Element | null {
  const focused = document.activeElement;
  // The bar and the dock are fixed and sit outside <main>, so a click there says nothing about the page.
  if (focused?.closest('main')) {
    const { top } = focused.getBoundingClientRect();
    if (top >= 0 && top < window.innerHeight) return focused;
  }

  const blocks = [...document.querySelectorAll('[data-scroll-anchor]')];
  const line = window.innerHeight * 0.45;
  // A block in a closed tab has no box. It reports a top of 0 and would win every time.
  return blocks.findLast((block) => {
    const { top, height } = block.getBoundingClientRect();
    return height > 0 && top <= line;
  }) ?? null;
}

/**
 * Runs `mutate`, then cancels any shift it caused in what the visitor is looking at. Themes differ
 * in type metrics and padding, so without this a switch would scroll the widget being compared away.
 */
export function holdScrollAnchor(mutate: () => void): void {
  if (document.querySelector('.stage-fullscreen[open]')) {
    mutate();
    return;
  }
  const anchor = findScrollAnchor();
  const before = anchor?.getBoundingClientRect().top ?? 0;

  mutate();

  if (!anchor?.isConnected) return;
  const drift = anchor.getBoundingClientRect().top - before;
  if (Math.abs(drift) < 1) return;

  if (activeLenis) {
    activeLenis.resize();
    activeLenis.scrollTo(activeLenis.scroll + drift, { immediate: true, force: true });
  } else {
    window.scrollBy({ top: drift, behavior: 'instant' });
  }
}
