import { Environment, Lightformer } from '@react-three/drei';
import { useMemo } from 'react';
import { BufferGeometry, Color, TorusKnotGeometry, type Mesh } from 'three';
import { ExplodePart, Pivot, type ArtifactProps } from '../stage';

const RODS = Array.from({ length: 13 }, (_, index) => (index - 6) * 0.34);

/** Cut through the tube at six cross-sections, keeping the original seam normals. */
function slice(knot: TorusKnotGeometry, index: number) {
  const { tubularSegments, radialSegments } = knot.parameters;
  const start = Math.round(index * tubularSegments / 6);
  const end = Math.round((index + 1) * tubularSegments / 6);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', knot.getAttribute('position'));
  geometry.setAttribute('normal', knot.getAttribute('normal'));
  geometry.setIndex(knot.index);
  geometry.setDrawRange(start * radialSegments * 6, (end - start) * radialSegments * 6);
  return geometry;
}

const KNOT = new TorusKnotGeometry(0.98, 0.31, 260, 48, 2, 3);
const CAGE = new TorusKnotGeometry(0.98, 0.31, 96, 8, 2, 3);
const ARCS = Array.from({ length: 6 }, (_, index) => {
  const angle = (index + 0.5) * Math.PI * 2 / 3;
  return {
    geometry: slice(KNOT, index), wire: slice(CAGE, index),
    x: Math.cos(angle), y: Math.sin(angle), z: index % 2 ? -0.64 : 0.64,
  };
});

const transmissionOnly: Mesh['onBeforeRender'] = (renderer, _scene, _camera, _geometry, material) => {
  material.colorWrite = renderer.getRenderTarget() !== null;
};

/**
 * The canvas is transparent, and three.js refracts empty pixels as pure white, which burns the
 * glass out. Repeat the stone and the disc behind the rods in the transmission pass only.
 * The page's own backdrop still shows around the sculpture.
 */
function RefractedWall({ tokens }: ArtifactProps) {
  const { bgCanvas, accentSecondary } = tokens;
  const disc = useMemo(() => new Color(bgCanvas).lerp(new Color(accentSecondary), 0.65), [bgCanvas, accentSecondary]);
  return (
    <group position-z={-3} userData={{ helper: true }}>
      <mesh renderOrder={-2} onBeforeRender={transmissionOnly}>
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial color={bgCanvas} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0.8, 2.1, 0.1]} renderOrder={-1} onBeforeRender={transmissionOnly}>
        <circleGeometry args={[2.8, 48]} />
        <meshBasicMaterial color={disc} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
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

      <RefractedWall tokens={tokens} />
      {RODS.map((x) => (
        <ExplodePart key={x} offset={[x * 0.4, 0, -1.1]}>
          <mesh position={[x, 0, -1.7]}>
            <cylinderGeometry args={[0.028, 0.028, 4.4, 12]} />
            <meshBasicMaterial color={tokens.textPrimary} />
          </mesh>
        </ExplodePart>
      ))}

      <Pivot>
        {ARCS.map(({ geometry, wire, x, y, z }, index) => (
          <ExplodePart key={index} offset={[x * 0.94, y * 0.94, z]}>
            <mesh geometry={geometry} userData={{ wire }}>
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
          </ExplodePart>
        ))}
      </Pivot>
    </>
  );
}
