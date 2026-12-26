import { useRef, type ReactNode } from 'react';
import type { Group } from 'three';
import { ExplodePart, Pivot, ShadowFloor, useMovingParts, type ArtifactProps } from '../stage';

const ROUGHNESS = 0.88;

/** Slow squash and stretch that keeps the volume constant, as if the piece were still soft. */
function Breathing({ phase, position, children }: { phase: number; position: [number, number, number]; children: ReactNode }) {
  const ref = useRef<Group>(null);

  useMovingParts((time) => {
    if (!ref.current) return;
    const stretch = 1 + Math.sin(time * 1.4 + phase) * 0.028;
    ref.current.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
  });

  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

export function ClayArtifact({ tokens }: ArtifactProps) {
  return (
    <>
      <Pivot>
        <ExplodePart offset={[-0.73, -0.4, -0.62]}>
          <Breathing phase={0} position={[-0.32, -0.28, 0]}>
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.94, 72, 56]} />
              <meshStandardMaterial color={tokens.accentPrimary} roughness={ROUGHNESS} />
            </mesh>
          </Breathing>
        </ExplodePart>
        <ExplodePart offset={[0.86, 0.22, -0.23]}>
          <Breathing phase={1.7} position={[0.92, 0.02, 0.12]}>
            <mesh rotation-z={-0.2} castShadow receiveShadow>
              <capsuleGeometry args={[0.36, 1.05, 24, 48]} />
              <meshStandardMaterial color={tokens.accentSecondary} roughness={ROUGHNESS} />
            </mesh>
          </Breathing>
        </ExplodePart>
        <ExplodePart offset={[-0.25, 1.1, 0.06]}>
          <Breathing phase={3.1} position={[-0.2, 0.84, 0.18]}>
            <mesh rotation={[1.25, 0.18, 0]} castShadow receiveShadow>
              <torusGeometry args={[0.54, 0.235, 40, 88]} />
              <meshStandardMaterial color={tokens.bgSurface} roughness={ROUGHNESS} />
            </mesh>
          </Breathing>
        </ExplodePart>
        <ExplodePart offset={[0.55, -0.58, 0.65]}>
          <Breathing phase={4.4} position={[0.42, -0.86, 0.86]}>
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.36, 48, 36]} />
              <meshStandardMaterial color={tokens.bgSurface} roughness={ROUGHNESS} />
            </mesh>
          </Breathing>
        </ExplodePart>
        <ExplodePart offset={[-0.92, -0.48, 0.38]}>
          <Breathing phase={5.2} position={[-1.12, -0.96, 0.62]}>
            <mesh rotation-z={Math.PI / 2.3} castShadow receiveShadow>
              <capsuleGeometry args={[0.21, 0.42, 20, 36]} />
              <meshStandardMaterial color={tokens.accentSecondary} roughness={ROUGHNESS} />
            </mesh>
          </Breathing>
        </ExplodePart>
      </Pivot>
      <ShadowFloor y={-1.24} opacity={0.16} />
    </>
  );
}
