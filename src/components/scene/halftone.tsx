import { useFrame, useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import { Color, MathUtils, Vector3 } from 'three';
import { useStage } from './stage';

const vertexShader = /* glsl */ `
  #include <clipping_planes_pars_vertex>
  varying vec3 vView;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vView = mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`;

/** Three printed tones per facet: bare colour, a light dot screen, a heavy dot screen. */
const fragmentShader = /* glsl */ `
  #include <clipping_planes_pars_fragment>
  uniform vec3 uKey;
  uniform vec3 uColor;
  uniform vec3 uInk;
  uniform float uCell;
  varying vec3 vView;
  void main() {
    #include <clipping_planes_fragment>
    vec3 facet = normalize(cross(dFdx(vView), dFdy(vView)));
    float light = dot(facet, normalize(uKey));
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

/** Flat colour shaded with a printed dot screen. The dots keep their size on screen, as print does. */
export function HalftoneMaterial({ color, ink }: { color: string; ink: string }) {
  const { spatial } = useStage();
  const key = useMemo(() => new Vector3(-0.5, 0.75, 0.6), []);
  useFrame(() => {
    const angle = MathUtils.degToRad(spatial.lightAzimuthRef.current);
    key.set(-0.5 * Math.cos(angle) + 0.6 * Math.sin(angle), 0.75, 0.6 * Math.cos(angle) + 0.5 * Math.sin(angle));
  });
  const dpr = useThree((state) => state.viewport.dpr);
  // Kept between renders. A new object here would rebuild the material and compile its shader again.
  const shader = useMemo(
    () => ({
      clipping: true,
      uniforms: { uKey: { value: key }, uColor: { value: new Color(color) }, uInk: { value: new Color(ink) }, uCell: { value: DOT_PITCH * dpr } },
      vertexShader,
      fragmentShader,
    }),
    [color, ink, dpr, key],
  );
  return <shaderMaterial args={[shader]} />;
}
