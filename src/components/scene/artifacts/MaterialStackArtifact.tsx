import { useRef } from 'react';
import type { Group } from 'three';
import type { ThemeTokens } from '../../../themes/types';
import { roundedRect, slab } from '../shapes';
import { ExplodePart, Pivot, ShadowFloor, useMovingParts, type ArtifactProps } from '../stage';

const THICKNESS = 0.32;

/** Widest first. Each layer is the same distance inside the last on every side, like a contour map. */
const LAYERS = (
  [
    { inset: 0, tone: 'accentPrimary' },
    { inset: 0.27, tone: 'accentSecondary' },
    { inset: 0.54, tone: 'bgSurfaceAlt' },
    { inset: 0.8, tone: 'bgCanvas' },
  ] satisfies { inset: number; tone: keyof ThemeTokens }[]
).map(({ inset, tone }) => {
  const height = 2 - inset * 2;
  const geometry = slab(roundedRect(3 - inset * 2, height, height / 2, 7), { depth: THICKNESS, bevel: 0.07, bevelSegments: 2 });
  geometry.rotateX(-Math.PI / 2);
  return { tone, geometry };
});

/** Height of a layer's top face. The gaps open and close from the bottom up, and never close entirely. */
const levelOf = (index: number, time: number) =>
  -0.72 + index * (THICKNESS + 0.1 + (0.5 - Math.cos(time * 0.8 - index * 0.5) * 0.5) * 0.16);

export function MaterialStackArtifact({ tokens }: ArtifactProps) {
  const stackRef = useRef<Group>(null);

  useMovingParts((time) => {
    stackRef.current?.children.forEach((layer, index) => {
      layer.position.y = levelOf(index, time);
    });
  });

  return (
    <>
      <Pivot>
        <group ref={stackRef}>
          {LAYERS.map(({ tone, geometry }, index) => (
            <group key={tone} position-y={levelOf(index, 2)}>
              <ExplodePart offset={[0, (index - 1.5) * 0.62, 0]}>
                <mesh geometry={geometry} castShadow receiveShadow>
                  <meshStandardMaterial color={tokens[tone]} roughness={0.9} />
                </mesh>
              </ExplodePart>
            </group>
          ))}
        </group>
      </Pivot>
      <ShadowFloor y={-1.12} opacity={0.14} />
    </>
  );
}
