import { useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import { Color } from 'three';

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

/** Flat colour shaded with a printed dot screen. The dots keep their size on screen, as print does. */
export function HalftoneMaterial({ color, ink }: { color: string; ink: string }) {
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
  return <shaderMaterial args={[shader]} />;
}
