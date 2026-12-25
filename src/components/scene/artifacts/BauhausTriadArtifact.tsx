import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';
import { Pivot, ShadowFloor, useStage, type ArtifactProps } from '../stage';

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
  const { still, speed } = useStage();
  const cubeRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (cubeRef.current && !still) cubeRef.current.rotation.y = 0.2 + quarterTurns(clock.elapsedTime * speed);
  });

  return (
    <>
      <Pivot>
        <mesh position={[0, PLINTH_TOP - 0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[3, 0.3, 1.9]} />
          <meshStandardMaterial color={tokens.textPrimary} roughness={0.9} />
        </mesh>
        <mesh position={[0.78, PLINTH_TOP + 0.13, -0.36]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.26, 1.06]} />
          <meshStandardMaterial color={tokens.textPrimary} roughness={0.9} />
        </mesh>
        <mesh ref={cubeRef} position={[-0.68, PLINTH_TOP + 0.52, -0.22]} rotation-y={0.2} castShadow receiveShadow>
          <boxGeometry args={[1.04, 1.04, 1.04]} />
          <meshStandardMaterial color={tokens.accentPrimary} roughness={ROUGHNESS} />
        </mesh>
        <mesh position={[0.78, PLINTH_TOP + 1.12, -0.36]} castShadow receiveShadow>
          <coneGeometry args={[0.5, 1.72, 44]} />
          <meshStandardMaterial color={YELLOW} roughness={ROUGHNESS} />
        </mesh>
        <mesh position={[0.24, PLINTH_TOP + 0.4, 0.5]} castShadow receiveShadow>
          <sphereGeometry args={[0.4, 28, 18]} />
          <meshStandardMaterial color={tokens.accentSecondary} roughness={ROUGHNESS} />
        </mesh>
      </Pivot>
      <ShadowFloor y={-1.15} opacity={0.18} />
    </>
  );
}
