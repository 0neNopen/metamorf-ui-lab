import { useRef } from 'react';
import type { Mesh } from 'three';
import { ExplodePart, Pivot, ShadowFloor, useMovingParts, type ArtifactProps } from '../stage';

/** The third primary. It is the shadow ink of the theme, so it has no palette token of its own. */
const YELLOW = '#E0A800';
const ROUGHNESS = 0.85;
const PLINTH_TOP = -0.84;

/** Seconds between turns, and the share of that time one quarter turn takes. */
const PERIOD = 2.6;
const TURNING = 0.13;

/** Quarter turns with a long rest in between, one straight move at a time. */
const quarterTurns = (time: number) => {
  const turns = Math.floor(time / PERIOD);
  const progress = Math.min(1, (time / PERIOD - turns) / TURNING);
  return (turns + progress * progress * (3 - 2 * progress)) * (Math.PI / 2);
};

/** Kandinsky's three shapes in their three colours, on a black plinth with one step. */
export function BauhausTriadArtifact({ tokens }: ArtifactProps) {
  const cubeRef = useRef<Mesh>(null);

  useMovingParts((time) => {
    if (cubeRef.current) cubeRef.current.rotation.y = 0.2 + quarterTurns(time);
  });

  return (
    <>
      <Pivot>
        <ExplodePart offset={[0, -0.82, 0]}>
          <mesh position={[0, PLINTH_TOP - 0.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[3, 0.3, 1.9]} />
            <meshStandardMaterial color={tokens.textPrimary} roughness={0.9} />
          </mesh>
        </ExplodePart>
        <ExplodePart offset={[0.5, -0.33, -0.28]}>
          <mesh position={[0.78, PLINTH_TOP + 0.13, -0.36]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.26, 1.06]} />
            <meshStandardMaterial color={tokens.textPrimary} roughness={0.9} />
          </mesh>
        </ExplodePart>
        <ExplodePart offset={[-0.78, 0.62, -0.24]}>
          <mesh ref={cubeRef} position={[-0.68, PLINTH_TOP + 0.52, -0.22]} rotation-y={0.2} castShadow receiveShadow>
            <boxGeometry args={[1.04, 1.04, 1.04]} />
            <meshStandardMaterial color={tokens.accentPrimary} roughness={ROUGHNESS} />
          </mesh>
        </ExplodePart>
        <ExplodePart offset={[0.68, 0.76, -0.42]}>
          <mesh position={[0.78, PLINTH_TOP + 1.12, -0.36]} castShadow receiveShadow>
            <coneGeometry args={[0.5, 1.72, 44]} />
            <meshStandardMaterial color={YELLOW} roughness={ROUGHNESS} />
          </mesh>
        </ExplodePart>
        <ExplodePart offset={[0.55, 0.5, 1.24]}>
          <mesh position={[0.24, PLINTH_TOP + 0.4, 0.5]} castShadow receiveShadow>
            <sphereGeometry args={[0.4, 28, 18]} />
            <meshStandardMaterial color={tokens.accentSecondary} roughness={ROUGHNESS} />
          </mesh>
        </ExplodePart>
      </Pivot>
      <ShadowFloor y={-1.15} opacity={0.18} />
    </>
  );
}
