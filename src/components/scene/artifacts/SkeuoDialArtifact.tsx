import { useLayoutEffect, useRef } from 'react';
import { Color, ExtrudeGeometry, LatheGeometry, Matrix4, Shape, Vector2, type Group, type InstancedMesh } from 'three';
import { roundedRect, slab } from '../shapes';
import { approach, ExplodePart, Pivot, ShadowFloor, useMovingParts, type ArtifactProps } from '../stage';

const PLATE = slab(roundedRect(2.8, 2.8, 0.3, 5), { depth: 0.3, bevel: 0.05, bevelSegments: 1 });

/** A cog with shallow teeth, which is what knurling looks like from a metre away. */
function createKnurl(radius: number, relief: number, teeth: number, depth: number): ExtrudeGeometry {
  const outline = new Shape(
    Array.from({ length: teeth * 2 }, (_, index) => {
      const angle = (index / (teeth * 2)) * Math.PI * 2;
      const reach = index % 2 === 0 ? radius : radius - relief;
      return new Vector2(Math.cos(angle) * reach, Math.sin(angle) * reach);
    }),
  );
  return new ExtrudeGeometry(outline, { depth, bevelEnabled: false });
}
const COLLAR = createKnurl(0.98, 0.05, 44, 0.2);

/** Turned bakelite: a skirt, a chamfer and a shallow dish on top. Lathes turn around y, so it is tipped towards z. */
const KNOB = new LatheGeometry(
  [[0, 0.5], [0.62, 0.5], [0.7, 0.54], [0.76, 0.5], [0.82, 0.24], [0.88, 0.2]].map(([r, y]) => new Vector2(r, y)).reverse(),
  36,
);
KNOB.rotateX(Math.PI / 2);

/** Eleven stops over three quarters of a turn, from lower left to lower right. */
const STOPS = 11;
const SWEEP = Math.PI * 1.5;
const angleOf = (stop: number) => SWEEP / 2 - (stop / (STOPS - 1)) * SWEEP;
const STUD_RING = 1.17;
/** Seconds the dial rests in each detent. */
const DWELL = 0.8;
const RESTING_STOP = 7;

/** Up the scale and back down again, one detent at a time. */
const stopAt = (time: number) => {
  const step = (Math.floor(time / DWELL) + RESTING_STOP) % ((STOPS - 1) * 2);
  return step < STOPS ? step : (STOPS - 1) * 2 - step;
};

export function SkeuoDialArtifact({ tokens }: ArtifactProps) {
  const dialRef = useRef<Group>(null);
  const studsRef = useRef<InstancedMesh>(null);
  const shownRef = useRef(-1);
  const lit = tokens.accentPrimary;
  const unlit = tokens.borderColor;

  useLayoutEffect(() => {
    const studs = studsRef.current;
    if (!studs) return;
    const matrix = new Matrix4();
    const upright = new Matrix4().makeRotationX(Math.PI / 2);
    for (let stop = 0; stop < STOPS; stop += 1) {
      const angle = angleOf(stop);
      matrix.makeTranslation(-Math.sin(angle) * STUD_RING, Math.cos(angle) * STUD_RING, 0.02);
      studs.setMatrixAt(stop, matrix.multiply(upright));
    }
    studs.instanceMatrix.needsUpdate = true;
    paintStuds(studs, RESTING_STOP, lit, unlit);
    shownRef.current = RESTING_STOP;
  }, [lit, unlit]);

  useMovingParts((time, delta) => {
    const dial = dialRef.current;
    if (!dial) return;
    const stop = stopAt(time);
    dial.rotation.z = approach(dial.rotation.z, angleOf(stop), 18, delta);
    if (studsRef.current && shownRef.current !== stop) {
      paintStuds(studsRef.current, stop, lit, unlit);
      shownRef.current = stop;
    }
  });

  return (
    <>
      <Pivot>
        <ExplodePart offset={[-0.84, 0.12, -1.18]}>
          <mesh geometry={PLATE} castShadow receiveShadow>
            <meshStandardMaterial color={tokens.bgSurface} roughness={0.72} />
          </mesh>
        </ExplodePart>
        <ExplodePart offset={[-0.55, 0.1, -0.52]}>
          <instancedMesh ref={studsRef} args={[undefined, undefined, STOPS]} receiveShadow>
            <cylinderGeometry args={[0.05, 0.06, 0.08, 8]} />
            <meshStandardMaterial roughness={0.7} />
          </instancedMesh>
        </ExplodePart>
        <ExplodePart offset={[0, 0.02, 0.22]}>
          <mesh geometry={COLLAR} castShadow receiveShadow>
            <meshStandardMaterial color={tokens.accentSecondary} roughness={0.42} metalness={0.25} />
          </mesh>
        </ExplodePart>
        <group ref={dialRef} rotation-z={angleOf(RESTING_STOP)}>
          <ExplodePart offset={[1.04, -0.05, 1.02]}>
            <mesh geometry={KNOB} castShadow receiveShadow>
              <meshStandardMaterial color={tokens.textPrimary} roughness={0.5} />
            </mesh>
          </ExplodePart>
          <ExplodePart offset={[0.86, 1.02, 1.3]}>
            <mesh position={[0, 0.5, 0.52]}>
              <boxGeometry args={[0.075, 0.36, 0.06]} />
              <meshStandardMaterial color={tokens.accentContrast} roughness={0.7} />
            </mesh>
          </ExplodePart>
        </group>
      </Pivot>
      <ShadowFloor y={-1.55} opacity={0.2} />
    </>
  );
}

/** Every stud up to the pointer shows green, like the level lamps on a tape deck. */
function paintStuds(studs: InstancedMesh, stop: number, lit: string, unlit: string): void {
  const color = new Color();
  for (let index = 0; index < STOPS; index += 1) studs.setColorAt(index, color.set(index <= stop ? lit : unlit));
  if (studs.instanceColor) studs.instanceColor.needsUpdate = true;
}
