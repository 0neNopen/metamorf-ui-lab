import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import { useStudioSettings } from '../../context/StudioSettingsContext';
import { useTheme } from '../../context/ThemeContext';
import { useElementInView } from '../../hooks/useElementInView';
import type { ScrollBridge } from '../../hooks/useLenisScroll';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { supportsWebGL } from '../../lib/webgl';
import { THEMES } from '../../themes/registry';
import { solidTokens } from '../../themes/remix';
import { KineticHeading } from '../motion/KineticHeading';
import { ThemeLink } from '../motion/ThemeButton';
import { FallbackArtifactSvg } from '../scene/FallbackArtifactSvg';
import { WebGLErrorBoundary } from '../scene/WebGLErrorBoundary';

const MetamorphicScene = lazy(() => import('../scene/MetamorphicScene'));

/** Zone 1: exhibit title and readout on seven columns, the 3D stage on five plus the page margin. */
export function HeroStage({ scroll }: { scroll: ScrollBridge }) {
  const { theme, effectiveTheme } = useTheme();

  return (
    <section id="hero" data-scroll-anchor aria-label="Exhibit" className="hero">
      <div className="hero-stage">
        <Stage scroll={scroll} />
      </div>

      <div className="hero-copy">
        <div className="meta flex justify-between gap-6">
          <span className="text-ink">01 / Stage</span>
          <span>
            Exhibit {THEMES.indexOf(theme) + 1} of {THEMES.length}
          </span>
        </div>

        <KineticHeading as="h1" text={theme.name} className="display mt-6 lg:mt-auto lg:pt-10" />

        {/* One column on phones, and again between lg and xl, where the stage takes half the width. */}
        <div className="mt-8 grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-x-10 gap-y-7 max-md:grid-cols-1 lg:mt-10 lg:max-xl:grid-cols-1">
          <div className="flex flex-col items-start gap-7">
            <p className="lede">{theme.tagline}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-3">
              <ThemeLink href="#lab">Enter the lab</ThemeLink>
              <ThemeLink href="#inspector" variant="secondary">
                Copy its CSS
              </ThemeLink>
            </div>
          </div>
          <dl className="rule-b self-start">
            {[
              ['Era', theme.era],
              ['Surface', effectiveTheme.surfaceParadigm],
              ['Motion', effectiveTheme.motion.label],
              ['Sculpture', theme.scene.material],
            ].map(([term, detail]) => (
              <div key={term} className="rule-t grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3 py-2.5">
                <dt className="meta">{term}</dt>
                <dd className="text-sm leading-snug font-medium">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Stage({ scroll }: { scroll: ScrollBridge }) {
  const { effectiveTheme } = useTheme();
  // A sculpture keeps its form and lights in a remix, and takes on the borrowed palette.
  const theme = useMemo(
    () => ({ ...effectiveTheme, tokens: solidTokens(effectiveTheme.tokens) }),
    [effectiveTheme],
  );
  const { settings } = useStudioSettings();
  const reducedMotion = usePrefersReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const inView = useElementInView(frameRef);

  useEffect(() => {
    if (!settings.parallax) {
      pointerRef.current = { x: 0, y: 0 };
      return;
    }
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [settings.parallax]);

  const fallback = <FallbackArtifactSvg scene={theme.scene} />;

  return (
    <figure ref={frameRef} className="stage-frame">
      <div className="stage-canvas">
        {supportsWebGL() ? (
          <WebGLErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <MetamorphicScene
                theme={theme}
                scroll={scroll}
                pointerRef={pointerRef}
                readoutRef={readoutRef}
                speed={settings.rotation / 100}
                active={inView}
                still={reducedMotion}
              />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          fallback
        )}
      </div>
      <figcaption className="stage-caption meta">
        <span>{theme.scene.title}</span>
        <span ref={readoutRef} aria-hidden="true" className="flex-none" />
      </figcaption>
    </figure>
  );
}
