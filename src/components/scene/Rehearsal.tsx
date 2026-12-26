import { createPortal, useThree } from '@react-three/fiber';
import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { Scene, type Camera, type Material, type WebGLRenderer } from 'three';
import { THEMES } from '../../themes/registry';
import type { ThemeDefinition, ThemeId } from '../../themes/types';
import { Exhibit } from './Exhibit';
import { StageProvider, useStage } from './stage';

/** Milliseconds before each exhibit, so the visible sculpture keeps its frame rate in between. */
const REST = 120;
/** Milliseconds between looks at whether the driver has finished compiling. */
const POLL = 16;

interface RehearsalProps {
  /** The theme on show when rehearsals begin. It is compiled already. */
  opening: ThemeId;
  /** True while the stage is out of view, when nothing should draw. */
  paused: boolean;
}

/**
 * Stages every other theme once in a scene nobody sees. Compiling a sculpture's shaders can take a
 * quarter of a second, and the first switch to a theme would otherwise spend that mid-ripple.
 */
export function Rehearsal({ opening, paused }: RehearsalProps) {
  // In shortcut order from the opening theme, which is the order people tend to try them in.
  const [queue, setQueue] = useState(() => {
    const start = THEMES.findIndex((theme) => theme.id === opening);
    return [...THEMES.slice(start + 1), ...THEMES.slice(0, start)];
  });
  const [resting, setResting] = useState(true);

  // Pausing only holds back the next exhibit. One that has started always finishes compiling.
  useEffect(() => {
    if (!resting || paused) return;
    const timer = window.setTimeout(() => setResting(false), REST);
    return () => window.clearTimeout(timer);
  }, [resting, paused]);

  if (resting || queue.length === 0) return null;
  return (
    <RunThrough
      theme={queue[0]}
      onDone={() => {
        setQueue(queue.slice(1));
        setResting(true);
      }}
    />
  );
}

function RunThrough({ theme, onDone }: { theme: ThemeDefinition; onDone: () => void }) {
  const signals = useStage();
  const { gl, camera, scene: visibleScene } = useThree();
  const [scene] = useState(() => new Scene());
  const cues = useMemo(() => ({ ...signals, config: theme.scene, still: true }), [signals, theme]);
  const finish = useEffectEvent(onDone);

  useEffect(
    () =>
      compile(gl, scene, camera, () => {
        // Shadow and refraction passes only compile when they draw, so this takes one real frame. The
        // visible scene is painted straight over it, before the browser shows anything.
        gl.render(scene, camera);
        gl.render(visibleScene, camera);
        finish();
      }),
    [gl, camera, scene, visibleScene],
  );

  return createPortal(
    <StageProvider value={cues}>
      <Exhibit theme={theme} rehearsal />
    </StageProvider>,
    scene,
  );
}

/**
 * Compiles in the background and calls back once every program is ready. three.js has compileAsync
 * for this, but it cannot be cancelled and throws if a material is disposed while it waits.
 *
 * It starts on a timer because React mounts everything twice in development. drei disposes its line
 * materials in between, and the browser logs a warning for each program deleted while it compiles.
 */
function compile(gl: WebGLRenderer, scene: Scene, camera: Camera, onReady: () => void) {
  let pending: Set<Material> | undefined;
  const look = () => {
    pending ??= gl.compile(scene, camera);
    for (const material of pending) {
      const { currentProgram } = gl.properties.get(material) as { currentProgram?: { isReady(): boolean } };
      if (!currentProgram || currentProgram.isReady()) pending.delete(material);
    }
    if (pending.size > 0) timer = window.setTimeout(look, POLL);
    else onReady();
  };
  let timer = window.setTimeout(look);
  return () => window.clearTimeout(timer);
}
