import { Canvas, useFrame, type Size } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { MathUtils } from 'three';
import type { Scene3DConfig, ThemeDefinition } from '../../themes/types';
import { Exhibit } from './Exhibit';
import { FallbackArtifactSvg } from './FallbackArtifactSvg';
import { Rehearsal } from './Rehearsal';
import { approach, MAX_DELTA, StageProvider, useStage, type StageSignals } from './stage';

const FIELD_OF_VIEW = 30;
/** Pixels the caption takes from the top of the stage once it wraps to two lines. */
const CAPTION_SPACE = 60;
/** Milliseconds the first sculpture gets to itself for its entrance. */
const REHEARSAL_DELAY = 900;

interface MetamorphicSceneProps extends Omit<StageSignals, 'config'> {
  theme: ThemeDefinition;
  /** False while the stage is scrolled out of view, which stops the render loop. */
  active: boolean;
}

/**
 * The one WebGL canvas in the app. It mounts once and stays mounted. A theme switch swaps what is
 * inside: sculpture, material, lights and camera position.
 */
export default function MetamorphicScene({
  theme,
  active,
  scroll,
  pointerRef,
  readoutRef,
  speed,
  still,
}: MetamorphicSceneProps) {
  const [painted, setPainted] = useState(false);
  const [rehearsing, setRehearsing] = useState(false);
  const signals = useMemo(
    () => ({ config: theme.scene, scroll, pointerRef, readoutRef, speed, still }),
    [theme.scene, scroll, pointerRef, readoutRef, speed, still],
  );

  useEffect(() => {
    if (!painted) return;
    const timer = window.setTimeout(() => setRehearsing(true), REHEARSAL_DELAY);
    return () => window.clearTimeout(timer);
  }, [painted]);

  return (
    <>
      {!painted && <FallbackArtifactSvg scene={theme.scene} />}
      <Canvas
        role="img"
        aria-label={`3D sculpture: ${theme.scene.title}. ${theme.scene.material}.`}
        dpr={[1, 1.5]}
        frameloop={active && !still ? 'always' : 'demand'}
        shadows="percentage"
        // Tone mapping would shift the palette, and these colours are specified exactly.
        flat
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: FIELD_OF_VIEW, position: [0, theme.scene.camera.height, theme.scene.camera.distance] }}
        onCreated={() => requestAnimationFrame(() => setPainted(true))}
      >
        <StageProvider value={signals}>
          <CameraRig />
          {/* Keyed so that the entrance starts over and no theme inherits another's lights. */}
          <group key={theme.id}>
            <Exhibit theme={theme} />
          </group>
          {rehearsing && <Rehearsal opening={theme.id} paused={!active} />}
        </StageProvider>
      </Canvas>
    </>
  );
}

/** Pulls back and rises as the hero scrolls away, and steps back further when the stage is narrow. */
function CameraRig() {
  const { config, scroll, still } = useStage();

  useFrame(({ camera, size }, frameDelta) => {
    const travel = still ? 0 : MathUtils.clamp(scroll.scrollViewportsRef.current, 0, 1);
    const target = framing(config, size, travel);
    const delta = Math.min(frameDelta, MAX_DELTA);
    // One demand-driven frame has to land exactly, so reduced motion skips the easing.
    const rate = still ? Number.POSITIVE_INFINITY : 5;
    camera.position.y = approach(camera.position.y, target.height, rate, delta);
    camera.position.z = approach(camera.position.z, target.distance, rate, delta);
    camera.lookAt(0, target.lift - travel * 0.35, 0);
  });

  return null;
}

function framing({ camera }: Scene3DConfig, { width, height }: Size, travel: number) {
  // Poses are composed on a stage about 750px tall. A phone's is half that, so the caption needs a
  // larger share of it: the camera backs off and rises, which sets the sculpture lower in frame.
  const headroom = MathUtils.clamp(CAPTION_SPACE / height - 0.08, 0, 0.2);
  const distance = (camera.distance * Math.max(1, (1.02 * height) / width)) / (1 - headroom);
  const lift = headroom * distance * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
  return { distance: distance * (1 + travel * 0.2), height: camera.height + lift + travel * 1.8, lift };
}
