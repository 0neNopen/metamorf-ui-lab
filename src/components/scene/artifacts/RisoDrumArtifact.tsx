import { Edges } from '@react-three/drei';
import { useRef } from 'react';
import { DoubleSide, type Group } from 'three';
import { HalftoneMaterial } from '../halftone';
import { ExplodePart, Pivot, useMovingParts, type ArtifactProps } from '../stage';

const DRUM = { radius: 0.76, length: 1.9, sides: 14 };
const ROLLER = { radius: 0.3, length: 2.1, sides: 10 };

/** Offsets of the second plate, in stage units. The press drifts from one to the other and back. */
const REGISTER = [
  [0.075, -0.06],
  [0.03, -0.022],
] as const;
/** Seconds between corrections. */
const CHECK = 1.6;

/** A printer's registration mark: ring, dot and cross. */
function Mark({ ink }: { ink: string }) {
  const paint = <meshBasicMaterial color={ink} side={DoubleSide} toneMapped={false} />;
  return (
    <>
      <mesh>
        <ringGeometry args={[0.36, 0.4, 48]} />
        {paint}
      </mesh>
      <mesh>
        <circleGeometry args={[0.1, 24]} />
        {paint}
      </mesh>
      {[0, Math.PI / 2].map((turn) => (
        <mesh key={turn} rotation-z={turn}>
          <planeGeometry args={[1.14, 0.03]} />
          {paint}
        </mesh>
      ))}
    </>
  );
}

export function RisoDrumArtifact({ tokens }: ArtifactProps) {
  const drumRef = useRef<Group>(null);
  const rollerRef = useRef<Group>(null);
  const plateRef = useRef<Group>(null);

  useMovingParts((time, delta) => {
    // The sheet runs between them, so they turn against each other at the same surface speed.
    if (drumRef.current) drumRef.current.rotation.y += delta * 0.6;
    if (rollerRef.current) rollerRef.current.rotation.y -= (delta * 0.6 * DRUM.radius) / ROLLER.radius;
    if (plateRef.current) {
      const [x, y] = REGISTER[Math.floor(time / CHECK) % REGISTER.length];
      plateRef.current.position.set(x, y, -0.01);
    }
  });

  const { accentPrimary: red, accentSecondary: blue, bgSurface: stock } = tokens;
  return (
    <>
      <Pivot>
        <group position={[-0.16, 0.2, 0]}>
          <ExplodePart offset={[-0.42, 0.92, 0]}>
            <group rotation-z={Math.PI / 2}>
              <group ref={drumRef}>
                <mesh>
                  <cylinderGeometry args={[DRUM.radius, DRUM.radius, DRUM.length, DRUM.sides]} />
                  <HalftoneMaterial color={red} ink={blue} />
                  <Edges threshold={12} color={blue} lineWidth={2} toneMapped={false} />
                </mesh>
                <ExplodePart offset={[0, 1.48, 0]}>
                  <mesh>
                    <cylinderGeometry args={[0.13, 0.13, DRUM.length + 0.5, 10]} />
                    <meshBasicMaterial color={blue} toneMapped={false} />
                  </mesh>
                </ExplodePart>
              </group>
            </group>
          </ExplodePart>

          <ExplodePart offset={[0.35, -0.94, -0.36]}>
            <group position-y={-(DRUM.radius + ROLLER.radius + 0.04)} rotation-z={Math.PI / 2}>
              <group ref={rollerRef}>
                <mesh>
                  <cylinderGeometry args={[ROLLER.radius, ROLLER.radius, ROLLER.length, ROLLER.sides]} />
                  <meshBasicMaterial color={blue} toneMapped={false} />
                  <Edges threshold={12} color={stock} lineWidth={1.25} toneMapped={false} />
                </mesh>
              </group>
            </group>
          </ExplodePart>

          {/* The sheet leaving the press, with its first ink down and the second a little to one side */}
          <ExplodePart offset={[0.28, -0.2, 0.56]} rotate={[0.2, 0, 0]}>
            <group position={[0, -(DRUM.radius + 0.02), 0.62]}>
              <mesh>
                <boxGeometry args={[1.7, 0.02, 2.3]} />
                <meshBasicMaterial color={stock} toneMapped={false} />
                <Edges color={blue} lineWidth={1.5} toneMapped={false} />
              </mesh>
              <group position={[0, 0.014, 0.62]} rotation-x={-Math.PI / 2}>
                <mesh>
                  <circleGeometry args={[0.34, 40]} />
                  <meshBasicMaterial color={red} toneMapped={false} />
                </mesh>
                <mesh position={[0.07, -0.05, 0.004]}>
                  <ringGeometry args={[0.31, 0.345, 40]} />
                  <meshBasicMaterial color={blue} toneMapped={false} />
                </mesh>
              </group>
            </group>
          </ExplodePart>
        </group>
      </Pivot>

      <group position={[1.12, 1.12, 0.3]}>
        <ExplodePart offset={[0.56, 0.48, 0.34]}>
          <group ref={plateRef} position={[REGISTER[0][0], REGISTER[0][1], -0.01]}>
            <Mark ink={red} />
          </group>
        </ExplodePart>
        <Mark ink={blue} />
      </group>
    </>
  );
}
