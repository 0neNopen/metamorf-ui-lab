import { Environment, Lightformer, Line } from '@react-three/drei';
import { useRef } from 'react';
import { BoxGeometry, EdgesGeometry, LatheGeometry, Vector2, type Group } from 'three';
import { dialSegments, type Point } from '../lines';
import { ExplodePart, Pivot, useMovingParts, type ArtifactProps } from '../stage';

const CAGE = 1.24;
const BRACKET = 0.34;

const CAGE_EDGES = Array.from(
  new EdgesGeometry(new BoxGeometry(CAGE * 2, CAGE * 2, CAGE * 2)).getAttribute('position').array,
);

/** Three short strokes at each of the cage's eight corners. */
const CAGE_BRACKETS: Point[] = [-1, 1].flatMap((x) =>
  [-1, 1].flatMap((y) =>
    [-1, 1].flatMap((z): Point[] => {
      const corner: Point = [x * CAGE, y * CAGE, z * CAGE];
      return [
        corner,
        [x * (CAGE - BRACKET), corner[1], corner[2]],
        corner,
        [corner[0], y * (CAGE - BRACKET), corner[2]],
        corner,
        [corner[0], corner[1], z * (CAGE - BRACKET)],
      ];
    }),
  ),
);

/** Radius and height pairs up one side of a turned part: shoulders, grooves and a bored end. */
const LATHE_PROFILE = [
  [0.14, -1], [0.3, -1], [0.34, -0.96], [0.34, -0.74], [0.27, -0.71], [0.27, -0.64], [0.52, -0.6], [0.58, -0.54],
  [0.58, -0.42], [0.5, -0.39], [0.5, -0.33], [0.78, -0.29], [0.82, -0.25], [0.82, 0.25], [0.78, 0.29], [0.5, 0.33],
  [0.5, 0.39], [0.58, 0.42], [0.58, 0.54], [0.52, 0.6], [0.27, 0.64], [0.27, 0.71], [0.34, 0.74], [0.34, 0.96],
  [0.3, 1], [0.14, 1],
].map(([radius, height]) => new Vector2(radius, height));

/** Eight sides, so each machined shoulder reads as flats and not as a smooth vase. */
const CORE = [0, 10, 15].map((start, index) =>
  new LatheGeometry(LATHE_PROFILE.slice(start, [11, 16, 26][index]), 8),
);
const DIAL = dialSegments({ radius: 1.06, divisions: 72, tick: 0.05, majorEvery: 6, majorTick: 0.12 });

/**
 * Strip lights around a dark room, in neutral greys. Each flat of the core flares as it turns past a
 * strip and goes dark again, which is what makes the surface read as machined metal. It lives out
 * here because drei photographs the room again whenever its children are new.
 */
const STUDIO = (
  <Environment resolution={256} frames={1}>
    <color attach="background" args={['#1A1C19']} />
    <Lightformer form="rect" intensity={7} position={[-4, 0.5, 0.5]} rotation-y={Math.PI / 2} scale={[1.6, 8, 1]} />
    <Lightformer form="rect" intensity={4.5} position={[3.4, 0.5, 3]} rotation-y={-Math.PI * 0.72} scale={[0.9, 8, 1]} />
    <Lightformer form="rect" intensity={6} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[6, 1.6, 1]} />
  </Environment>
);

export function IndustrialCyberArtifact({ tokens }: ArtifactProps) {
  const coreRef = useRef<Group>(null);
  const dialRef = useRef<Group>(null);

  useMovingParts((_time, delta) => {
    if (coreRef.current) coreRef.current.rotation.y -= delta * 0.9;
    if (dialRef.current) dialRef.current.rotation.y += delta * 0.35;
  });

  return (
    <>
      {STUDIO}
      <Pivot>
        <ExplodePart offset={[0, 0.16, 0]}>
          <group ref={coreRef}>
            {CORE.map((geometry, index) => (
              <ExplodePart key={index} offset={[0, (index - 1) * 0.52, 0]}>
                <mesh geometry={geometry}>
                  <meshStandardMaterial color="#5C6058" metalness={0.7} roughness={0.35} flatShading />
                </mesh>
              </ExplodePart>
            ))}
          </group>
        </ExplodePart>
        <ExplodePart offset={[0, -1.64, 0]}>
          <group ref={dialRef}>
            <Line points={DIAL} segments color={tokens.accentPrimary} lineWidth={1.25} toneMapped={false} />
          </group>
        </ExplodePart>
        <ExplodePart offset={[0, 0.78, -0.86]}>
          <Line points={CAGE_EDGES} segments color={tokens.textSecondary} lineWidth={1} toneMapped={false} />
        </ExplodePart>
        <ExplodePart offset={[0, 0.78, 0.3]}>
          <Line points={CAGE_BRACKETS} segments color={tokens.accentPrimary} lineWidth={2.5} toneMapped={false} />
        </ExplodePart>
      </Pivot>
    </>
  );
}
