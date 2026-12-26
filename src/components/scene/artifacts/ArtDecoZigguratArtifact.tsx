import { Environment, Lightformer } from '@react-three/drei';
import { BoxGeometry, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ExplodePart, Pivot, type ArtifactProps } from '../stage';

const FILLET = 0.035;

/** Width and height of each stage of the tower, from the ground up. */
const STAGES = [
  { width: 2.3, height: 0.36 },
  { width: 1.84, height: 0.38 },
  { width: 1.4, height: 0.42 },
  { width: 0.98, height: 0.5 },
  { width: 0.6, height: 0.44 },
].map((stage, index, all) => ({
  ...stage,
  floor: -1.46 + all.slice(0, index).reduce((sum, { height }) => sum + height, 0),
}));
const SUMMIT = STAGES[STAGES.length - 1].floor + STAGES[STAGES.length - 1].height;

/** Ribs climb the middle of all four faces. On the wider stages they stand in threes. */
const RIBS = STAGES.map(({ width, height, floor }, stage) =>
  [0, 1, 2, 3].flatMap((side) =>
    (stage < 3 ? [-1, 0, 1] : [0]).map((column) =>
      new BoxGeometry(0.045, height, 0.05)
        .translate(column * width * 0.16, floor + height / 2, width / 2)
        .rotateY((side * Math.PI) / 2),
    ),
  ),
);

/** One fin of the sunburst: a flat bar that widens from its foot to its square-cut tip. */
function createFin(length: number): BoxGeometry {
  const fin = new BoxGeometry(0.2, length, 0.12);
  const position = fin.getAttribute('position');
  for (let index = 0; index < position.count; index += 1) {
    if (position.getY(index) < 0) position.setX(index, position.getX(index) * 0.3);
  }
  fin.translate(0, length / 2, 0);
  return fin;
}

/** Long and short fins by turns across a half circle, the longest one upright. */
const FINS = [0.8, 0.62, 0.98, 0.7, 1.2, 0.7, 0.98, 0.62, 0.8].map((length, index) =>
  createFin(length)
    .rotateZ(((4 - index) * 20 * Math.PI) / 180)
    .translate(0, SUMMIT, 0),
);

/** Half discs step forward from the foot of the fan. */
const halfDisc = (radius: number, depth: number) =>
  new CylinderGeometry(radius, radius, depth, 20, 1, false, -Math.PI / 2, Math.PI)
    .rotateX(-Math.PI / 2)
    .translate(0, SUMMIT, 0);

/** A floor and its brass trim travel together. */
const FLOORS = STAGES.map(({ width, height, floor }, index) => ({
  stone: new BoxGeometry(width, height, width).translate(0, floor + height / 2, 0),
  metal: mergeGeometries([
    new BoxGeometry(width + 0.05, FILLET, width + 0.05).translate(0, floor + height, 0),
    ...RIBS[index],
  ]),
}));
const HUB = halfDisc(0.355, 0.22);
const CAPS = mergeGeometries([halfDisc(0.4, 0.18), halfDisc(0.16, 0.28)]);

/** Tall lamps in a dark hall, so brass has something to mirror. Declared here so that it is photographed once. */
const HALL = (
  <Environment resolution={256} frames={1}>
    <color attach="background" args={['#1C1A16']} />
    <Lightformer form="rect" color="#FFF6E4" intensity={5} position={[-4, 1, 2]} rotation-y={Math.PI / 2.6} scale={[1.8, 8, 1]} />
    <Lightformer form="rect" color="#FFF6E4" intensity={4} position={[4, 0.5, 2.4]} rotation-y={-Math.PI / 2.6} scale={[1.2, 8, 1]} />
    <Lightformer form="rect" color="#FFF6E4" intensity={5} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} />
  </Environment>
);

export function ArtDecoZigguratArtifact({ tokens }: ArtifactProps) {
  const stone = <meshStandardMaterial color={tokens.bgSurface} metalness={0.3} roughness={0.42} flatShading />;
  const brass = <meshStandardMaterial color={tokens.accentPrimary} metalness={0.65} roughness={0.32} flatShading />;
  return (
    <>
      {HALL}
      <Pivot>
        {FLOORS.map((floor, index) => (
          <ExplodePart key={index} offset={[0, -1.1 + index * 0.34, 0]}>
            <mesh geometry={floor.stone}>{stone}</mesh>
            <mesh geometry={floor.metal}>{brass}</mesh>
          </ExplodePart>
        ))}
        <ExplodePart offset={[0, 0.58, 0.46]}>
          <mesh geometry={HUB}>{stone}</mesh>
          <mesh geometry={CAPS}>{brass}</mesh>
        </ExplodePart>
        {FINS.map((fin, index) => (
          <ExplodePart key={index} offset={[(index - 4) * 0.13, 0.96, -0.18]}>
            <mesh geometry={fin}>{brass}</mesh>
          </ExplodePart>
        ))}
      </Pivot>
    </>
  );
}
