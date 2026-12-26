import { Edges, Line } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';
import type { Point } from '../lines';
import { approach, ExplodePart, Pivot, useMovingParts, type ArtifactProps } from '../stage';

const BAYS = 5;
const BAY = 0.6;
const HALF_SPAN = (BAYS * BAY) / 2;
const HALF_WIDTH = 0.46;
const RISE = 0.84;

const foot = (index: number, side: number): Point => [index * BAY - HALF_SPAN, 0, side * HALF_WIDTH];
const apex = (index: number): Point => [(index + 0.5) * BAY - HALF_SPAN, RISE, 0];
const bays = Array.from({ length: BAYS }, (_, index) => index);

/** A Warren truss folded into a prism: two chords below, one above, and a pyramid of struts per bay. */
const MEMBERS: Point[] = [
  ...[-1, 1].flatMap((side) => [foot(0, side), foot(BAYS, side)]),
  apex(0),
  apex(BAYS - 1),
  ...bays.flatMap((index) =>
    [-1, 1].flatMap((side) => [foot(index, side), apex(index), apex(index), foot(index + 1, side)]),
  ),
  ...[...bays, BAYS].flatMap((index) => [foot(index, -1), foot(index, 1)]),
];

/** A dimension line: the measured length, an extension line at each end, and a slash where they cross. */
function dimension(from: Point, to: Point, offset: Point): Point[] {
  const shift = (point: Point, by: number): Point => [
    point[0] + offset[0] * by,
    point[1] + offset[1] * by,
    point[2] + offset[2] * by,
  ];
  const [start, end] = [shift(from, 1), shift(to, 1)];
  const slash = 0.075;
  return [
    start,
    end,
    ...[from, to].flatMap((point) => [shift(point, 0.12), shift(point, 1.16)]),
    ...[start, end].flatMap(([x, y, z]): Point[] => [
      [x - slash, y - slash, z],
      [x + slash, y + slash, z],
    ]),
  ];
}

const DIMENSIONS = [
  ...dimension([-HALF_SPAN, 0, HALF_WIDTH], [HALF_SPAN, 0, HALF_WIDTH], [0, 1.3, 0]),
  ...dimension([HALF_SPAN, 0, HALF_WIDTH], [HALF_SPAN, RISE, HALF_WIDTH], [0.42, 0, 0]),
  ...bays.slice(1).flatMap((index): Point[] => [
    [index * BAY - HALF_SPAN, 1.25, HALF_WIDTH],
    [index * BAY - HALF_SPAN, 1.35, HALF_WIDTH],
  ]),
];

/** Seconds the load rests on each apex. */
const DWELL = 1.1;
const loadAt = (time: number) => {
  const step = Math.floor(time / DWELL) % ((BAYS - 1) * 2);
  return apex(step < BAYS ? step : (BAYS - 1) * 2 - step)[0];
};

function Solid({ size, at, fill, ink }: { size: Point; at: Point; fill: string; ink: string }) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={fill} toneMapped={false} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      <Edges color={ink} lineWidth={1.5} toneMapped={false} />
    </mesh>
  );
}

export function BlueprintTrussArtifact({ tokens }: ArtifactProps) {
  const loadRef = useRef<Group>(null);

  useMovingParts((time, delta) => {
    const load = loadRef.current;
    if (load) load.position.x = approach(load.position.x, loadAt(time), 26, delta);
  });

  const { bgSurface: fill, bgSurfaceAlt: plate, textPrimary: ink, accentPrimary: callout } = tokens;
  return (
    <Pivot>
      <group position-y={-0.28}>
        <ExplodePart offset={[0, -0.48, 0]}>
          <Solid size={[HALF_SPAN * 2 + 0.34, 0.1, HALF_WIDTH * 2 + 0.24]} at={[0, -0.07, 0]} fill={plate} ink={ink} />
        </ExplodePart>
        {[-1, 1].map((side) => (
          <ExplodePart key={side} offset={[side * 0.6, -1.08, 0]}>
            <Solid size={[0.34, 0.66, 1.3]} at={[side * HALF_SPAN, -0.45, 0]} fill={fill} ink={ink} />
          </ExplodePart>
        ))}
        <ExplodePart offset={[0, 0.36, 0]}>
          <Line points={MEMBERS} segments color={ink} lineWidth={2} toneMapped={false} />
        </ExplodePart>
        <ExplodePart offset={[0, 0.94, 0.36]}>
          <Line points={DIMENSIONS} segments color={callout} lineWidth={1.5} toneMapped={false} />
        </ExplodePart>
        <ExplodePart offset={[0, 0.6, 0]}>
          <group ref={loadRef} position={[apex(2)[0], RISE + 0.15, 0]}>
            <mesh rotation-x={Math.PI}>
              <coneGeometry args={[0.1, 0.22, 4]} />
              <meshBasicMaterial color={callout} toneMapped={false} />
            </mesh>
          </group>
        </ExplodePart>
      </group>
    </Pivot>
  );
}
