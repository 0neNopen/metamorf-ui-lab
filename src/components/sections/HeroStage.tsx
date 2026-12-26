import { ArrowDown, Maximize2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useSpatialStage } from '../../context/SpatialStageContext';
import { useStudioSettings } from '../../context/StudioSettingsContext';
import { useTheme } from '../../context/ThemeContext';
import { useElementInView } from '../../hooks/useElementInView';
import { setScrollLocked, type ScrollBridge } from '../../hooks/useLenisScroll';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { buildRootCss } from '../../themes/exporters';
import { getTheme, THEMES } from '../../themes/registry';
import { solidTokens } from '../../themes/remix';
import type { ThemeDefinition } from '../../themes/types';
import { CopyButton } from '../controls/CopyButton';
import { KineticHeading } from '../motion/KineticHeading';
import { ThemeButton, ThemeLink } from '../motion/ThemeButton';
import { FallbackArtifactSvg } from '../scene/FallbackArtifactSvg';
import { MuseumHud } from '../scene/MuseumHud';
import { WebGLErrorBoundary } from '../scene/WebGLErrorBoundary';

const MetamorphicScene = lazy(() => import('../scene/MetamorphicScene'));

export function HeroStage({ scroll }: { scroll: ScrollBridge }) {
  const { theme, effectiveTheme } = useTheme();
  const { open } = useSpatialStage();
  const readoutRef = useRef<HTMLSpanElement>(null);
  const css = buildRootCss(effectiveTheme);

  return (
    <section id="hero" data-scroll-anchor aria-label="Exhibit" className="hero">
      <div className="hero-top meta">
        <span className="stage-number">01 / Stage</span>
        <span>Exhibit {THEMES.indexOf(theme) + 1} of {THEMES.length}</span>
        <span className="stage-title">{theme.scene.title}</span>
        <span ref={readoutRef} aria-hidden="true" className="stage-yaw" />
      </div>

      <div className="hero-stage">
        <svg className="hero-wordmark" aria-hidden="true" viewBox="0 0 1000 240" preserveAspectRatio="none">
          <text x="500" y="207" textAnchor="middle" textLength="970" lengthAdjust="spacingAndGlyphs">
            {theme.shortName.toUpperCase()}
          </text>
        </svg>
        <Stage scroll={scroll} readoutRef={readoutRef} />
      </div>

      <div className="hero-bottom">
        <div className="hero-copy">
          <KineticHeading as="h1" text={theme.name} className="display" />
          <p>{theme.tagline}</p>
          <div className="hero-actions">
            <ThemeButton onClick={open} aria-keyshortcuts="F" aria-haspopup="dialog">
              <Maximize2 size={16} aria-hidden="true" />Inspect 3D <kbd className="kbd">F</kbd>
            </ThemeButton>
            <ThemeLink href="#lab" variant="secondary">Enter the lab <ArrowDown size={16} aria-hidden="true" /></ThemeLink>
            <CopyButton text={() => css} subject={css} className="w-auto!"
              variant="secondary" label="Copy its CSS" copied="Copied" failed="Copy failed" />
          </div>
        </div>
        <dl className="hero-ledger">
          {[
            ['Era', theme.era],
            ['Surface', effectiveTheme.surfaceParadigm],
            ['Motion', effectiveTheme.motion.label],
            ['Sculpture', theme.scene.material],
          ].map(([term, detail]) => (
            <div key={term} className="rule-t">
              <dt className="meta">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function solidTheme(theme: ThemeDefinition) {
  return { ...theme, tokens: solidTokens(theme.tokens) };
}

function Stage({ scroll, readoutRef }: { scroll: ScrollBridge; readoutRef: RefObject<HTMLSpanElement | null> }) {
  const { effectiveTheme } = useTheme();
  const { expanded, close, compareThemeId, signals, renderMode, resetCameraNonce, hudHidden } = useSpatialStage();
  const theme = useMemo(() => solidTheme(effectiveTheme), [effectiveTheme]);
  const partner = useMemo(() => compareThemeId && solidTheme(getTheme(compareThemeId)), [compareThemeId]);
  const { settings } = useStudioSettings();
  const reducedMotion = usePrefersReducedMotion();
  const frameRef = useRef<HTMLDialogElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const inView = useElementInView(frameRef);

  useLayoutEffect(() => {
    const dialog = frameRef.current;
    if (!expanded || !dialog) return;
    const top = window.scrollY;
    setScrollLocked(true);
    dialog.showModal();
    return () => {
      dialog.close();
      window.scrollTo({ top, behavior: 'instant' });
      setScrollLocked(false);
    };
  }, [expanded]);

  useEffect(() => {
    if (!settings.parallax || expanded || reducedMotion) {
      pointerRef.current = { x: 0, y: 0 };
      return;
    }
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [settings.parallax, expanded, reducedMotion]);

  const fallback = <FallbackArtifactSvg scene={theme.scene} />;
  return (
    <dialog
      ref={frameRef}
      className={expanded ? 'stage-fullscreen' : 'stage-inline'}
      role={expanded ? 'dialog' : 'group'}
      aria-label={expanded ? '3D museum' : theme.scene.title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      {partner && <div className="cutaway-ground" style={{ background: partner.tokens.bgCanvas }} />}
      <div className="stage-canvas">
        {typeof WebGL2RenderingContext !== 'undefined' ? (
          <WebGLErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <MetamorphicScene
                theme={theme}
                partner={partner}
                expanded={expanded}
                mode={renderMode}
                resetCameraNonce={resetCameraNonce}
                spatial={signals}
                scroll={scroll}
                pointerRef={pointerRef}
                readoutRef={readoutRef}
                speed={settings.rotation / 100}
                active={inView || expanded}
                still={reducedMotion}
              />
            </Suspense>
          </WebGLErrorBoundary>
        ) : fallback}
      </div>
      {partner && !hudHidden && <div aria-hidden="true" className="cutaway-rule" />}
      {expanded && <MuseumHud dialog={frameRef} />}
    </dialog>
  );
}
