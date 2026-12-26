import { OrbitControls } from '@react-three/drei';
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MathUtils, PerspectiveCamera, Plane, Scene, Spherical, Vector2, Vector4 } from 'three';
import type { RenderMode } from '../../context/SpatialStageContext';
import type { ThemeDefinition } from '../../themes/types';
import { Exhibit } from './Exhibit';
import { FallbackArtifactSvg } from './FallbackArtifactSvg';
import { Rehearsal } from './Rehearsal';
import { approach, MAX_DELTA, StageProvider, useStage, type StageSignals } from './stage';

const CAMERA = { fov: 30, position: [0, 1, 7] as [number, number, number] };
const CONTEXT = { antialias: true, alpha: true, powerPreference: 'high-performance' } as const;
const REHEARSAL_DELAY = 900;

interface ExhibitionProps {
  theme: ThemeDefinition;
  partner: ThemeDefinition | null;
  mode: RenderMode;
}

interface MetamorphicSceneProps extends ExhibitionProps, Omit<StageSignals, 'config' | 'explosion'> {
  active: boolean;
  resetCameraNonce: number;
}

export default function MetamorphicScene({
  theme, partner, mode, active, expanded, resetCameraNonce, spatial, scroll, pointerRef, readoutRef, speed, still,
}: MetamorphicSceneProps) {
  const [painted, setPainted] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  // Probe the actual display canvas before Fiber measures it. Three reuses this exact context.
  const checkContext = useCallback((canvas: HTMLCanvasElement | null) => {
    if (canvas && !canvas.getContext('webgl2', CONTEXT)) setUnavailable(true);
  }, []);
  const [rehearsing, setRehearsing] = useState(false);
  const explosion = useRef(0);
  const signals = useMemo(
    () => ({ config: theme.scene, scroll, pointerRef, readoutRef, speed, still, spatial, expanded, explosion }),
    [theme.scene, scroll, pointerRef, readoutRef, speed, still, spatial, expanded],
  );

  useEffect(() => {
    if (!painted) return;
    const timer = window.setTimeout(() => setRehearsing(true), REHEARSAL_DELAY);
    return () => window.clearTimeout(timer);
  }, [painted]);

  if (unavailable) return <FallbackArtifactSvg scene={theme.scene} />;
  return (
    <>
      {!painted && <FallbackArtifactSvg scene={theme.scene} />}
      <Canvas
        ref={checkContext}
        role="img"
        aria-label={`3D sculpture: ${theme.scene.title}. ${theme.scene.material}.`}
        dpr={[1, 1.5]}
        frameloop={active && !still ? 'always' : 'demand'}
        shadows="percentage"
        flat
        gl={CONTEXT}
        camera={CAMERA}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
          requestAnimationFrame(() => setPainted(true));
        }}
      >
        <StageProvider value={signals}>
          <CameraRig reset={resetCameraNonce} />
          {expanded && (
            <OrbitControls key={resetCameraNonce} makeDefault enableDamping={!still} dampingFactor={0.07}
              minDistance={2.8} maxDistance={11} enablePan={false} />
          )}
          <Exhibition theme={theme} partner={partner} mode={mode} />
          {rehearsing && <Rehearsal opening={theme.id} paused={!active || expanded} />}
        </StageProvider>
      </Canvas>
    </>
  );
}

function CameraRig({ reset }: { reset: number }) {
  const { config, scroll, still, spatial, explosion, expanded } = useStage();
  const invalidate = useThree((state) => state.invalidate);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const lastReset = useRef(reset);
  const resetting = useRef(false);
  const orbit = useMemo(() => new Spherical(), []);
  const framing = useRef({ height: 0, top: 0 });
  useLayoutEffect(() => {
    spatial.invalidateRef.current = invalidate;
    return () => { spatial.invalidateRef.current = () => {}; };
  }, [spatial, invalidate]);

  useLayoutEffect(() => {
    spatial.captureSnapshotRef.current = () => {
      if (!(camera instanceof PerspectiveCamera) || gl.getContext().isContextLost()) return null;
      // Frame the live model independently of hero scroll and the device's drawing buffer size.
      const lens = camera.clone();
      lens.clearViewOffset();
      lens.aspect = 1;
      lens.zoom = 0.96;
      lens.position.set(0, config.camera.height, config.camera.distance);
      lens.lookAt(0, 0, 0);
      lens.updateProjectionMatrix();
      const { width, height } = gl.getSize(new Vector2());
      const side = 1024 / gl.getPixelRatio();
      try {
        gl.setSize(side, side, false);
        gl.render(scene, lens);
        return gl.domElement.toDataURL('image/png');
      } catch {
        return null;
      } finally {
        gl.setSize(width, height, false);
        invalidate();
      }
    };
    return () => { spatial.captureSnapshotRef.current = () => null; };
  }, [camera, config, gl, invalidate, scene, spatial]);

  useLayoutEffect(() => {
    // Orbit always starts on the pedestal, even if the inline camera is several screens away.
    camera.position.set(0, config.camera.height, config.camera.distance);
    camera.lookAt(0, 0, 0);
    resetting.current = false;
    invalidate();
  }, [expanded, config, camera, invalidate]);

  useFrame(({ size: { width, height } }, frameDelta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const delta = Math.min(frameDelta, MAX_DELTA);
    const damp = (from: number, to: number) =>
      still || Math.abs(from - to) < 0.0001 ? to : approach(from, to, 10, delta);
    explosion.current = expanded ? damp(explosion.current, spatial.explodeRef.current) : 0;
    const { distance, height: rise } = config.camera;
    let inset = 0;
    let reserved = 0;
    if (expanded) {
      if (reset !== lastReset.current) {
        lastReset.current = reset;
        resetting.current = true;
      }
      if (resetting.current) {
        // Follow the orbit back. A straight path from the rear would cross the near zoom limit.
        const radius = Math.hypot(rise, distance);
        const phi = Math.atan2(distance, rise);
        orbit.setFromVector3(camera.position);
        orbit.radius = damp(orbit.radius, radius);
        orbit.phi = damp(orbit.phi, phi);
        orbit.theta = damp(orbit.theta, 0);
        if (orbit.theta === 0 && orbit.phi === phi && orbit.radius === radius) resetting.current = false;
        camera.position.setFromSpherical(orbit);
        camera.lookAt(0, 0, 0);
      }
      // Offset the projection, not the orbit target, to keep the pedestal above the instruments.
      const bottom = spatial.hudHeightRef.current;
      const frame = framing.current;
      frame.height = damp(frame.height, bottom);
      frame.top = damp(frame.top, bottom ? 68 : 0);
      inset = (frame.height - frame.top) / 2;
      reserved = frame.height + frame.top;
    } else {
      const travel = still ? 0 : MathUtils.clamp(scroll.scrollViewportsRef.current, 0, 1);
      camera.position.set(0, damp(camera.position.y, rise + travel * 1.8), damp(camera.position.z, distance * (1 + travel * 0.2)));
      camera.lookAt(0, -travel * 0.35, 0);
    }
    const available = Math.min(width * 0.92, Math.max(height * 0.26, height - reserved));
    const zoom = available / height / (1 + explosion.current * 0.54);
    if (camera.zoom !== zoom || camera.view?.offsetY !== inset || camera.view.width !== width || camera.view.height !== height) {
      camera.zoom = zoom;
      camera.setViewOffset(width, height, 0, inset, width, height);
    }
  }, -0.5);
  return null;
}

function Exhibition({ theme, partner, mode }: ExhibitionProps) {
  const signals = useStage();
  const [left, right] = useMemo(() => [new Plane(), new Plane()], []);
  const [second] = useState(() => new Scene());
  const silent = useRef(null);

  return (
    <>
      <Exhibit key={theme.id} theme={theme} mode={mode} plane={partner ? left : undefined} />
      {partner && (
        <Cutaway second={second} left={left} right={right} />
      )}
      {partner && createPortal(
        <StageProvider value={{ ...signals, config: partner.scene, readoutRef: silent }}>
          <Exhibit key={partner.id} theme={partner} mode={mode} plane={right} partner />
        </StageProvider>,
        second,
      )}
    </>
  );
}

/** Two passes on the same drawing buffer isolate the lamps, shadow maps and reflection environments. */
function Cutaway({ second, left, right }: { second: Scene; left: Plane; right: Plane }) {
  const { splitRatioRef } = useStage().spatial;
  const scissor = useMemo(() => new Vector4(), []);
  useFrame(({ gl, scene, camera, size }) => {
    camera.updateMatrixWorld();
    const ndc = splitRatioRef.current * 2 - 1;
    // Back-project the vertical screen line into a world plane through the eye. A fixed world X
    // would drift off the rule as soon as the visitor orbited, zoomed or changed aspect ratio.
    const p = camera.projectionMatrix.elements;
    left.normal.set(-p[0], 0, -ndc - p[8]).normalize().transformDirection(camera.matrixWorld);
    left.constant = -left.normal.dot(camera.position);
    right.copy(left).negate();

    // ShadowMaterial does not include Three's clipping chunks. Bound the two passes as well
    // so a projected shadow (or an extruded drafting stroke) cannot bleed across the seam.
    const x = size.width * splitRatioRef.current;
    gl.getScissor(scissor);
    const enabled = gl.getScissorTest();
    try {
      gl.setScissorTest(true);
      if (x > 0) {
        gl.setScissor(0, 0, x, size.height);
        gl.render(scene, camera);
      }
      if (x < size.width) {
        gl.setScissor(x, 0, size.width - x, size.height);
        gl.render(second, camera);
      }
    } finally {
      gl.setScissor(scissor);
      gl.setScissorTest(enabled);
    }
  }, 1);
  return null;
}
