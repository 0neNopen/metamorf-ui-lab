import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { LatheGeometry, Vector2, type Group } from 'three';
import { circle, roundedRect, slab } from '../shapes';
import { Pivot, ShadowFloor, useStage, type ArtifactProps } from '../stage';

const CHANNEL = { outer: 1.06, inner: 0.76, depth: 0.16 };

const OUTLINE = roundedRect(2.8, 2.8, 0.52, 6);
OUTLINE.holes.push(circle(CHANNEL.outer, 36));
const SLAB = slab(OUTLINE, { depth: 0.42, bevel: 0.07, bevelSegments: 2 });

/** The floor of the channel and the dome rising out of it, as one turned surface. */
const DOME = new LatheGeometry(
  [
    [CHANNEL.outer + 0.04, -CHANNEL.depth],
    [CHANNEL.inner + 0.03, -CHANNEL.depth],
    [CHANNEL.inner, -CHANNEL.depth + 0.03],
    ...Array.from({ length: 7 }, (_, index): [number, number] => {
      const angle = (index / 6) * (Math.PI / 2);
      return [Math.cos(angle) * (CHANNEL.inner - 0.02), Math.sin(angle) * 0.62 - 0.04];
    }),
  ].map(([radius, height]) => new Vector2(Math.max(0, radius), height)),
  32,
);
DOME.rotateX(Math.PI / 2);

const TRACK = (CHANNEL.outer + CHANNEL.inner) / 2;

/** One slab, one material. All that separates the parts is how each of them meets the light. */
export function NeumoReliefArtifact({ tokens }: ArtifactProps) {
  const { still, speed } = useStage();
  const beadRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (beadRef.current && !still) beadRef.current.rotation.z = -0.8 - clock.elapsedTime * 0.42 * speed;
  });

  const stone = <meshStandardMaterial color={tokens.bgSurface} roughness={0.95} />;
  return (
    <>
      <Pivot>
        <mesh geometry={SLAB} receiveShadow>
          {stone}
        </mesh>
        <mesh geometry={DOME} castShadow receiveShadow>
          {stone}
        </mesh>
        <group ref={beadRef} rotation-z={-0.8}>
          <mesh position={[0, TRACK, -CHANNEL.depth + 0.1]} castShadow>
            <sphereGeometry args={[0.1, 14, 10]} />
            <meshStandardMaterial color={tokens.accentPrimary} roughness={0.6} />
          </mesh>
        </group>
        {/* Stands in for the slab in the shadow pass, where its rounded edges would not show. */}
        <mesh position-z={-0.24} castShadow>
          <boxGeometry args={[2.7, 2.7, 0.34]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      </Pivot>
      <ShadowFloor y={-1.55} opacity={0.14} />
    </>
  );
}
