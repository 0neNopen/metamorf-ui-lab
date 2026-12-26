import { Edges } from '@react-three/drei';
import { useRef } from 'react';
import { BackSide, type Group } from 'three';
import { HalftoneMaterial } from '../halftone';
import { ExplodePart, Pivot, useMovingParts, type ArtifactProps } from '../stage';

interface InkSolidProps {
  kind: 'icosahedron' | 'octahedron';
  size: number;
  color: string;
  ink: string;
}

function InkSolid({ kind, size, color, ink }: InkSolidProps) {
  const solid =
    kind === 'icosahedron' ? <icosahedronGeometry args={[size, 0]} /> : <octahedronGeometry args={[size, 0]} />;

  return (
    <group>
      <mesh>
        {solid}
        <HalftoneMaterial color={color} ink={ink} />
        <Edges threshold={1} color={ink} lineWidth={3.2} toneMapped={false} />
      </mesh>
      {/* Inverted hull: only the back faces of a slightly larger copy show, as a solid outline. */}
      <mesh scale={1 + 0.055 / size}>
        {solid}
        <meshBasicMaterial color={ink} side={BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function NeobrutalArtifact({ tokens }: ArtifactProps) {
  const octaRef = useRef<Group>(null);
  const offcutRef = useRef<Group>(null);

  useMovingParts((_time, delta) => {
    if (octaRef.current) octaRef.current.rotation.y -= delta * 1.1;
    if (offcutRef.current) offcutRef.current.rotation.x += delta * 0.8;
  });

  const ink = tokens.borderColor;
  return (
    <Pivot>
      <ExplodePart offset={[0, 0, -0.6]}>
        <InkSolid kind="icosahedron" size={1.12} color={tokens.bgSurfaceAlt} ink={ink} />
      </ExplodePart>
      <ExplodePart offset={[0.65, 0.67, 0.53]}>
        <group ref={octaRef} position={[1.06, 1.02, 0.42]}>
          <InkSolid kind="octahedron" size={0.58} color={tokens.accentPrimary} ink={ink} />
        </group>
      </ExplodePart>
      <ExplodePart offset={[-0.73, -0.63, 0.43]}>
        <group ref={offcutRef} position={[-1.12, -0.86, 0.5]}>
          <InkSolid kind="icosahedron" size={0.46} color={tokens.bgSurface} ink={ink} />
        </group>
      </ExplodePart>
    </Pivot>
  );
}
