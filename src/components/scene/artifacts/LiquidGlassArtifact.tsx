import { Environment, Lightformer } from '@react-three/drei';
import { useMemo } from 'react';
import { MeshBasicMaterial, type WebGLRenderer } from 'three';
import { Pivot, type ArtifactProps } from '../stage';

const RODS = Array.from({ length: 13 }, (_, index) => (index - 6) * 0.34);

/**
 * The canvas is transparent, and three.js refracts empty pixels as pure white, which burns the
 * glass out. This wall gives the transmission pass the stage's stone colour to bend. It only draws
 * into that offscreen pass, so the page's own backdrop still shows around the sculpture.
 */
function RefractedWall({ color }: { color: string }) {
  const material = useMemo(() => new MeshBasicMaterial({ color, depthWrite: false, toneMapped: false }), [color]);
  return (
    <mesh
      position-z={-3}
      material={material}
      renderOrder={-1}
      onBeforeRender={(renderer: WebGLRenderer) => {
        material.colorWrite = renderer.getRenderTarget() !== null;
      }}
    >
      <planeGeometry args={[30, 30]} />
    </mesh>
  );
}

/**
 * Clear glass needs something to bend, so a row of dark rods stands behind the knot. The room is a
 * product photographer's: bright overhead panel, black cards at the sides to draw the edges.
 */
export function LiquidGlassArtifact({ tokens }: ArtifactProps) {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#C3C9D1']} />
        <Lightformer form="rect" intensity={2.6} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[7, 2.4, 1]} />
        <Lightformer form="rect" intensity={1.7} position={[-3, 1.5, 5]} rotation-y={Math.PI * 0.84} scale={[1.6, 5, 1]} />
        {[-1, 1].map((side) => (
          <Lightformer
            key={side}
            form="rect"
            color={tokens.textPrimary}
            position={[side * 5, 0, 0]}
            rotation-y={-side * (Math.PI / 2)}
            scale={[4.5, 7, 1]}
          />
        ))}
      </Environment>

      <RefractedWall color={tokens.bgCanvas} />
      {RODS.map((x) => (
        <mesh key={x} position={[x, 0, -1.7]}>
          <cylinderGeometry args={[0.028, 0.028, 4.4, 12]} />
          <meshBasicMaterial color={tokens.textPrimary} />
        </mesh>
      ))}

      <Pivot>
        <mesh>
          <torusKnotGeometry args={[0.98, 0.31, 260, 48, 2, 3]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transmission={0.94}
            ior={1.48}
            thickness={1.5}
            roughness={0.05}
            attenuationColor="#B9C4D0"
            attenuationDistance={2.6}
          />
        </mesh>
      </Pivot>
    </>
  );
}
