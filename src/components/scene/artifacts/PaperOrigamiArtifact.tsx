import { Edges } from '@react-three/drei';
import { useRef } from 'react';
import { BufferGeometry, DoubleSide, Float32BufferAttribute, type Group } from 'three';
import type { Point } from '../lines';
import { ExplodePart, Pivot, ShadowFloor, useMovingParts, type ArtifactProps } from '../stage';

type Facet = readonly [Point, Point, Point];

/** Separate vertices per facet, so every fold stays a hard edge. */
function fromFacets(facets: readonly Facet[]): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(facets.flat(2), 3));
  geometry.computeVertexNormals();
  return geometry;
}

const mirror = (facets: readonly Facet[]): Facet[] =>
  facets.map(([a, b, c]) => [
    [-a[0], a[1], a[2]],
    [-c[0], c[1], c[2]],
    [-b[0], b[1], b[2]],
  ]);

/* The crane faces +z. Only its right half is written out. */
const HALF_BODY: readonly Facet[] = [
  // Back, folded up to a peak
  [[0, 0.36, 0], [0, 0.1, 0.46], [0.28, 0.06, 0]],
  [[0, 0.36, 0], [0.28, 0.06, 0], [0, 0.1, -0.46]],
  // Belly
  [[0, -0.36, 0], [0.28, 0.06, 0], [0, 0.1, 0.46]],
  [[0, -0.36, 0], [0, 0.1, -0.46], [0.28, 0.06, 0]],
  // Neck and folded head
  [[0, 0.14, 0.34], [0.08, -0.12, 0.3], [0, 1, 1.02]],
  [[0, -0.28, 0.18], [0, 1, 1.02], [0.08, -0.12, 0.3]],
  [[0, 1, 1.02], [0.05, 0.82, 1], [0, 0.72, 1.4]],
  // Tail
  [[0, 0.14, -0.34], [0, 0.98, -1.22], [0.08, -0.12, -0.3]],
  [[0, -0.28, -0.18], [0.08, -0.12, -0.3], [0, 0.98, -1.22]],
];
const BODY = fromFacets([...HALF_BODY, ...mirror(HALF_BODY)]);

const RIGHT_WING: readonly Facet[] = [
  [[0, 0, 0.38], [0.74, 0.16, 0.3], [0, 0, -0.38]],
  [[0.74, 0.16, 0.3], [0.7, 0.06, -0.34], [0, 0, -0.38]],
  [[0.74, 0.16, 0.3], [1.5, 0.02, -0.2], [0.7, 0.06, -0.34]],
];
const WING_RIGHT = fromFacets(RIGHT_WING);
const WING_LEFT = fromFacets(mirror(RIGHT_WING));

/** A pleated paper medallion. */
function createRosette(radius: number, pleats: number, relief: number): BufferGeometry {
  const at = (index: number): Point => {
    const angle = (index / (pleats * 2)) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, index % 2 === 0 ? relief : -relief];
  };
  return fromFacets(Array.from({ length: pleats * 2 }, (_, index): Facet => [[0, 0, 0], at(index), at(index + 1)]));
}
const SUN = createRosette(1.16, 30, 0.07);

/** An accordion-folded sheet whose far edge is offset, so the pleats rake like waves. */
function createPleats(width: number, depth: number, folds: number, relief: number): BufferGeometry {
  const step = width / folds;
  const at = (index: number, far: boolean): Point => [
    index * step - width / 2 + (far ? step * 0.7 : 0),
    index % 2 === 0 ? relief : 0,
    far ? -depth / 2 : depth / 2,
  ];
  return fromFacets(
    Array.from({ length: folds }, (_, index): Facet[] => [
      [at(index, false), at(index + 1, false), at(index + 1, true)],
      [at(index, false), at(index + 1, true), at(index, true)],
    ]).flat(),
  );
}
const WAVE_FRONT = createPleats(3, 0.62, 12, 0.24);
const WAVE_MIDDLE = createPleats(3.2, 0.62, 10, 0.32);
const WAVE_BACK = createPleats(2.9, 0.62, 12, 0.24);

function Sheet({ geometry, color, fold }: { geometry: BufferGeometry; color: string; fold: string }) {
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.96} side={DoubleSide} flatShading />
      <Edges threshold={8} color={fold} lineWidth={1} toneMapped={false} />
    </mesh>
  );
}

export function PaperOrigamiArtifact({ tokens }: ArtifactProps) {
  const craneRef = useRef<Group>(null);
  const leftRef = useRef<Group>(null);
  const rightRef = useRef<Group>(null);
  const sunRef = useRef<Group>(null);

  useMovingParts((time) => {
    const beat = Math.sin(time * 1.5) * 0.2 + 0.24;
    if (rightRef.current) rightRef.current.rotation.z = beat;
    if (leftRef.current) leftRef.current.rotation.z = -beat;
    if (craneRef.current) craneRef.current.position.y = 0.34 - Math.sin(time * 1.5) * 0.05;
    if (sunRef.current) sunRef.current.rotation.z = time * 0.05;
  });

  const cream = tokens.bgSurface;
  return (
    <>
      <Pivot>
        <ExplodePart offset={[0.46, 0.65, -0.7]}>
          <group ref={sunRef} position={[0.34, 0.42, -0.95]}>
            <Sheet geometry={SUN} color={tokens.accentPrimary} fold="#6E1A1A" />
          </group>
        </ExplodePart>

        <group ref={craneRef} position={[-0.05, 0.34, 0.35]} rotation={[0.08, 0.62, 0]}>
          <ExplodePart offset={[0, 0.23, 0.48]}>
            <Sheet geometry={BODY} color={cream} fold={tokens.borderColor} />
          </ExplodePart>
          <ExplodePart offset={[0.62, -0.12, 0.18]}>
            <group ref={rightRef} position={[0.14, 0.18, 0]} rotation-z={0.24}>
              <Sheet geometry={WING_RIGHT} color={cream} fold={tokens.borderColor} />
            </group>
          </ExplodePart>
          <ExplodePart offset={[-0.62, -0.12, 0.18]}>
            <group ref={leftRef} position={[-0.14, 0.18, 0]} rotation-z={-0.24}>
              <Sheet geometry={WING_LEFT} color={cream} fold={tokens.borderColor} />
            </group>
          </ExplodePart>
        </group>

        <ExplodePart offset={[0, -0.65, 0.64]}>
          <group position={[-0.1, -1.2, 0.85]}>
            <Sheet geometry={WAVE_FRONT} color={tokens.accentSecondary} fold="#1E3742" />
          </group>
        </ExplodePart>
        <ExplodePart offset={[0, -0.18, 0]}>
          <group position={[0.05, -1.05, 0.25]}>
            <Sheet geometry={WAVE_MIDDLE} color={cream} fold={tokens.borderColor} />
          </group>
        </ExplodePart>
        <ExplodePart offset={[0, 0.27, -0.56]}>
          <group position={[-0.05, -0.98, -0.35]}>
            <Sheet geometry={WAVE_BACK} color={tokens.accentSecondary} fold="#1E3742" />
          </group>
        </ExplodePart>
      </Pivot>
      <ShadowFloor y={-1.24} opacity={0.12} />
    </>
  );
}
