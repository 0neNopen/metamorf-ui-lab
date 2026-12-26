import { useRef } from 'react';
import { ExtrudeGeometry, Shape, type Mesh } from 'three';
import { ExplodePart, Pivot, ShadowFloor, useMovingParts, type ArtifactProps } from '../stage';

const HALF = 0.85;
const NOTCH = 0.05;

/** A cube with one vertical quarter cut away, so that the cylinder can stand inside it. */
function createNotchedCube(): ExtrudeGeometry {
  const plan = new Shape();
  plan.moveTo(-HALF, -HALF);
  plan.lineTo(NOTCH, -HALF);
  plan.lineTo(NOTCH, -NOTCH);
  plan.lineTo(HALF, -NOTCH);
  plan.lineTo(HALF, HALF);
  plan.lineTo(-HALF, HALF);
  plan.closePath();
  const geometry = new ExtrudeGeometry(plan, { depth: HALF * 2, bevelEnabled: false });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -HALF, 0);
  return geometry;
}

const NOTCHED_CUBE = createNotchedCube();
const NICHE = (HALF + NOTCH) / 2;

export function SwissArtifact({ tokens }: ArtifactProps) {
  const discRef = useRef<Mesh>(null);

  useMovingParts((time) => {
    if (discRef.current) discRef.current.position.y = 0.42 + Math.sin(time * 0.7) * 0.05;
  });

  return (
    <>
      <Pivot>
        <ExplodePart offset={[-0.15, -0.62, -0.85]}>
          <mesh geometry={NOTCHED_CUBE} castShadow receiveShadow>
            <meshStandardMaterial color={tokens.bgSurface} roughness={0.92} />
          </mesh>
        </ExplodePart>
        <ExplodePart offset={[0.92, 0.4, 0.52]}>
          <mesh position={[NICHE, 0, NICHE]} castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.36, 3, 72]} />
            <meshStandardMaterial color={tokens.textPrimary} roughness={0.92} />
          </mesh>
        </ExplodePart>
        {/* Turned to face the lamp, so the red is lit to its full palette value. */}
        <ExplodePart offset={[-1.14, 0.84, 0.25]}>
          <mesh ref={discRef} position={[-1.36, 0.42, 0.86]} rotation={[Math.PI / 2, 0, 0.9]} castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.62, 0.07, 96]} />
            <meshStandardMaterial color={tokens.accentPrimary} roughness={0.92} />
          </mesh>
        </ExplodePart>
      </Pivot>
      <ShadowFloor y={-1.5} opacity={0.2} />
    </>
  );
}
