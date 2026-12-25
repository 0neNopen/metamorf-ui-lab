import { Edges } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { BackSide, Color, type Group } from 'three';
import { MAX_DELTA, Pivot, useStage, type ArtifactProps } from '../stage';

const vertexShader = /* glsl */ `
  varying vec3 vView;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = view.xyz;
    gl_Position = projectionMatrix * view;
  }
`;

/** Three printed tones per facet: bare colour, a light dot screen, a heavy dot screen. */
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uInk;
  uniform float uCell;
  varying vec3 vView;
  void main() {
    vec3 facet = normalize(cross(dFdx(vView), dFdy(vView)));
    float light = dot(facet, normalize(vec3(-0.5, 0.75, 0.6)));
    float radius = light > 0.62 ? 0.0 : (light > 0.22 ? 0.2 : 0.36);
    vec2 screen = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / uCell;
    float reach = length(fract(screen) - 0.5);
    float soften = 0.9 / uCell;
    float ink = step(0.01, radius) * (1.0 - smoothstep(radius - soften, radius + soften, reach));
    gl_FragColor = vec4(mix(uColor, uInk, ink), 1.0);
    #include <colorspace_fragment>
  }
`;

const DOT_PITCH = 6.5;

interface InkSolidProps {
  kind: 'icosahedron' | 'octahedron';
  size: number;
  color: string;
  ink: string;
}

function InkSolid({ kind, size, color, ink }: InkSolidProps) {
  const dpr = useThree((state) => state.viewport.dpr);
  // Kept between renders. A new object here would rebuild the material and compile its shader again.
  const shader = useMemo(
    () => ({
      uniforms: { uColor: { value: new Color(color) }, uInk: { value: new Color(ink) }, uCell: { value: DOT_PITCH * dpr } },
      vertexShader,
      fragmentShader,
    }),
    [color, ink, dpr],
  );
  const solid =
    kind === 'icosahedron' ? <icosahedronGeometry args={[size, 0]} /> : <octahedronGeometry args={[size, 0]} />;

  return (
    <group>
      <mesh>
        {solid}
        <shaderMaterial args={[shader]} />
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
  const { still, speed } = useStage();
  const octaRef = useRef<Group>(null);
  const offcutRef = useRef<Group>(null);

  useFrame((_state, frameDelta) => {
    if (still) return;
    const delta = Math.min(frameDelta, MAX_DELTA) * speed;
    if (octaRef.current) octaRef.current.rotation.y -= delta * 1.1;
    if (offcutRef.current) offcutRef.current.rotation.x += delta * 0.8;
  });

  const ink = tokens.borderColor;
  return (
    <Pivot>
      <InkSolid kind="icosahedron" size={1.12} color={tokens.bgSurfaceAlt} ink={ink} />
      <group ref={octaRef} position={[1.06, 1.02, 0.42]}>
        <InkSolid kind="octahedron" size={0.58} color={tokens.accentPrimary} ink={ink} />
      </group>
      <group ref={offcutRef} position={[-1.12, -0.86, 0.5]}>
        <InkSolid kind="icosahedron" size={0.46} color={tokens.bgSurface} ink={ink} />
      </group>
    </Pivot>
  );
}
