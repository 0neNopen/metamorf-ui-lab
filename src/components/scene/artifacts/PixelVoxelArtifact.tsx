import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, Matrix4, type Group, type InstancedMesh } from 'three';
import type { ThemeTokens } from '../../../themes/types';
import { Pivot, useStage, type ArtifactProps } from '../stage';

/** One character per cube, one string per row, one array per layer from the ground up. */
type Layers = readonly (readonly string[])[];

const PALETTE = {
  g: 'accentSecondary',
  c: 'textPrimary',
  o: 'accentPrimary',
} as const satisfies Record<string, keyof ThemeTokens>;

const MONUMENT: Layers = [
  ['.ggggg.', 'ggggggg', 'ggggggg', 'ggggggg', 'ggggggg', 'ggggggg', '.ggggg.'],
  ['.......', '.gcccg.', '.ccccc.', '.ccccc.', '.ccccc.', '.gcccg.', '.......'],
  ['.......', '.......', '..coc..', '..ooo..', '..coc..', '.......', '.......'],
];

const GEM: Layers = [
  ['.....', '.....', '..o..', '.....', '.....'],
  ['.....', '..o..', '.ooo.', '..o..', '.....'],
  ['..o..', '.oco.', 'occco', '.oco.', '..o..'],
  ['.....', '..o..', '.oco.', '..o..', '.....'],
  ['.....', '.....', '..o..', '.....', '.....'],
];

const UNIT = 0.29;
/** Slightly under a full unit, which leaves a dark seam around every cube. */
const CUBE = UNIT * 0.93;
/** Hover height of the gem per frame, in cubes. */
const BOB_FRAMES = [0, 0.5, 1, 0.5];

function Voxels({ layers, tokens }: { layers: Layers; tokens: ThemeTokens }) {
  const ref = useRef<InstancedMesh>(null);
  const cubes = useMemo(
    () =>
      layers.flatMap((rows, y) =>
        rows.flatMap((row, z) =>
          Array.from(row).flatMap((key, x) =>
            key in PALETTE
              ? [
                  {
                    x: (x - (row.length - 1) / 2) * UNIT,
                    y: y * UNIT,
                    z: (z - (rows.length - 1) / 2) * UNIT,
                    color: tokens[PALETTE[key as keyof typeof PALETTE]],
                  },
                ]
              : [],
          ),
        ),
      ),
    [layers, tokens],
  );

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new Matrix4();
    const color = new Color();
    cubes.forEach((cube, index) => {
      mesh.setMatrixAt(index, matrix.makeTranslation(cube.x, cube.y, cube.z));
      mesh.setColorAt(index, color.set(cube.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [cubes]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, cubes.length]}>
      <boxGeometry args={[CUBE, CUBE, CUBE]} />
      <meshStandardMaterial flatShading roughness={1} />
    </instancedMesh>
  );
}

export function PixelVoxelArtifact({ tokens }: ArtifactProps) {
  const { still } = useStage();
  const gemRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!gemRef.current || still) return;
    const frame = Math.floor(clock.elapsedTime * 3.5) % BOB_FRAMES.length;
    gemRef.current.position.y = (3.3 + BOB_FRAMES[frame]) * UNIT;
  });

  return (
    <Pivot>
      <group position-y={-1.24}>
        <Voxels layers={MONUMENT} tokens={tokens} />
        <group ref={gemRef} position-y={3.3 * UNIT}>
          <Voxels layers={GEM} tokens={tokens} />
        </group>
      </group>
    </Pivot>
  );
}
