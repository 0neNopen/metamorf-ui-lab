import { useEffect, useMemo, useRef } from 'react';
import { BoxGeometry, Color, Float32BufferAttribute, type Group } from 'three';
import type { ThemeTokens } from '../../../themes/types';
import type { Point } from '../lines';
import { ExplodePart, Pivot, useMovingParts, type ArtifactProps } from '../stage';

/**
 * How far each face leans from its ink, in the order three.js builds a box: right, left, top, bottom,
 * front, back. Above zero is towards white, below towards black. There is no lamp, so this small and
 * fixed difference is all that tells one side from another.
 */
const FACE_TONES = [-0.3, -0.3, 0.2, -0.45, 0, -0.12];
const WHITE = new Color('#FFFFFF');
const BLACK = new Color('#000000');

function createFlatBox(size: Point, ink: string): BoxGeometry {
  const geometry = new BoxGeometry(...size);
  const colors = FACE_TONES.flatMap((tone) => {
    const { r, g, b } = new Color(ink).lerp(tone > 0 ? WHITE : BLACK, Math.abs(tone));
    return [r, g, b, r, g, b, r, g, b, r, g, b];
  });
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

interface Plane {
  tone: keyof ThemeTokens;
  size: Point;
  at: Point;
  /** Where the plane slides to and back from. Left out for the parts that stay put. */
  slide?: Point;
}

const PLANES: readonly Plane[] = [
  { tone: 'bgSurface', size: [3, 0.13, 1.8], at: [0, -0.62, 0], slide: [0, 0, 0.26] },
  { tone: 'accentPrimary', size: [0.13, 2.5, 1.36], at: [-0.42, 0.28, -0.05], slide: [0, 0.3, 0] },
  { tone: 'accentSecondary', size: [1.5, 1.34, 0.13], at: [0.66, 0.02, 0.4], slide: [0.28, 0, 0] },
  { tone: 'textPrimary', size: [2.7, 0.13, 0.42], at: [0.16, 0.98, -0.3], slide: [-0.3, 0, 0] },
  { tone: 'textPrimary', size: [0.15, 1.5, 0.15], at: [1.2, 0.2, -0.56] },
  { tone: 'bgSurface', size: [0.5, 0.5, 0.5], at: [-1.02, -0.3, 0.42] },
  { tone: 'accentPrimary', size: [0.36, 0.36, 0.36], at: [0.62, 1.225, -0.3] },
  { tone: 'textPrimary', size: [0.62, 0.34, 0.62], at: [0.5, -0.86, -0.34] },
];

const PERIOD = 6;
/** Share of a cycle spent moving in each direction. The rest is spent still. */
const TRAVEL = 0.07;
const ease = (t: number) => 1 - (1 - t) ** 4;

/** 0 to 1 and back: a quick slide out, a long hold, a quick slide home, a long hold. */
function shuttle(time: number, offset: number): number {
  const phase = (((time / PERIOD + offset) % 1) + 1) % 1;
  if (phase < 0.5) return ease(Math.min(1, phase / TRAVEL));
  return 1 - ease(Math.min(1, (phase - 0.5) / TRAVEL));
}

function FlatPlane({ size, ink }: { size: Point; ink: string }) {
  const geometry = useMemo(() => createFlatBox(size, ink), [size, ink]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial vertexColors toneMapped={false} />
    </mesh>
  );
}

export function FlatPlanesArtifact({ tokens }: ArtifactProps) {
  const planesRef = useRef<Group>(null);

  useMovingParts((time) => {
    planesRef.current?.children.forEach((plane, index) => {
      const { at, slide } = PLANES[index];
      if (!slide) return;
      const reach = shuttle(time, index / 4);
      plane.position.set(at[0] + slide[0] * reach, at[1] + slide[1] * reach, at[2] + slide[2] * reach);
    });
  });

  return (
    <Pivot>
      <group ref={planesRef}>
        {PLANES.map(({ tone, size, at }, index) => (
          <group key={index} position={at}>
            <ExplodePart offset={[at[0] * 0.75, at[1] * 0.8, at[2] * 1.38]}>
              <FlatPlane size={size} ink={tokens[tone]} />
            </ExplodePart>
          </group>
        ))}
      </group>
    </Pivot>
  );
}
