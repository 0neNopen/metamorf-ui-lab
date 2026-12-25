import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { EdgesGeometry, IcosahedronGeometry, type Group } from 'three';
import { dialSegments, type Point } from '../lines';
import { MAX_DELTA, Pivot, useStage, type ArtifactProps } from '../stage';

const RADIUS = 1.12;
const SOLID = new IcosahedronGeometry(RADIUS, 1);
const SOLID_EDGES = Array.from(new EdgesGeometry(SOLID, 1).getAttribute('position').array);

const INNER_RING = dialSegments({ radius: 1.36, divisions: 60, tick: 0.04, majorEvery: 5, majorTick: 0.1 });
const OUTER_RING = dialSegments({ radius: 1.62, divisions: 96, tick: 0, majorEvery: 8, majorTick: 0.09 });

const FLOOR_Y = -1.5;
const SCOPE_RANGES = [0.55, 1.1, 1.65].map((radius) =>
  dialSegments({ radius, divisions: 64, tick: 0, majorEvery: 64, majorTick: 0 }),
);
const SCOPE_AXES: Point[] = [[-1.65, 0, 0], [1.65, 0, 0], [0, 0, -1.65], [0, 0, 1.65]];
const SWEEP: Point[] = [[0, 0, 0], [1.65, 0, 0]];

/**
 * A vector display. The edges are drawn twice: dim with no depth test, then bright behind an
 * unlit solid that hides the far side. Hidden lines stay faintly legible, as on a storage tube.
 */
export function TerminalWireframeArtifact({ tokens }: ArtifactProps) {
  const { still, speed } = useStage();
  const innerRef = useRef<Group>(null);
  const outerRef = useRef<Group>(null);
  const sweepRef = useRef<Group>(null);

  useFrame((_state, frameDelta) => {
    if (still) return;
    const delta = Math.min(frameDelta, MAX_DELTA) * speed;
    if (innerRef.current) innerRef.current.rotation.y -= delta * 0.7;
    if (outerRef.current) outerRef.current.rotation.y += delta * 0.35;
    if (sweepRef.current) sweepRef.current.rotation.y -= delta * 1.2;
  });

  const { textPrimary: bright, textSecondary: middle, borderColor: dim, bgCanvas: dark } = tokens;
  return (
    <>
      <Pivot>
        <Line points={SOLID_EDGES} segments color={dim} lineWidth={1} depthTest={false} renderOrder={0} toneMapped={false} />
        <mesh geometry={SOLID} scale={0.995} renderOrder={1}>
          {/* Writes depth only, so it hides the bright lines behind it and nothing else. */}
          <meshBasicMaterial color={dark} colorWrite={false} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
        <Line points={SOLID_EDGES} segments color={bright} lineWidth={1.75} renderOrder={2} toneMapped={false} />
      </Pivot>

      <group rotation={[0.42, 0, 0.3]}>
        <group ref={innerRef}>
          <Line points={INNER_RING} segments color={bright} lineWidth={1.25} renderOrder={2} toneMapped={false} />
        </group>
      </group>
      <group rotation={[-0.5, 0, -0.22]}>
        <group ref={outerRef}>
          <Line points={OUTER_RING} segments color={middle} lineWidth={1} renderOrder={2} toneMapped={false} />
        </group>
      </group>

      <group position-y={FLOOR_Y}>
        {SCOPE_RANGES.map((points, index) => (
          <Line key={index} points={points} segments color={dim} lineWidth={1} toneMapped={false} />
        ))}
        <Line points={SCOPE_AXES} segments color={dim} lineWidth={1} toneMapped={false} />
        <group ref={sweepRef}>
          <Line points={SWEEP} color={bright} lineWidth={1.5} toneMapped={false} />
        </group>
      </group>
    </>
  );
}
