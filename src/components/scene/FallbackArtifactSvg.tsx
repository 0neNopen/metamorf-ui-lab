import { TOKEN_VARIABLES } from '../../themes/css';
import type { Scene3DConfig, SilhouettePaint, ThemeTokens } from '../../themes/types';

const isToken = (paint: SilhouettePaint): paint is keyof ThemeTokens => !paint.startsWith('#');

const paint = (source?: SilhouettePaint) => {
  if (!source) return 'none';
  return isToken(source) ? `var(${TOKEN_VARIABLES[source]})` : source;
};

/** A flat drawing of the theme's sculpture. Shown while the 3D chunk loads, and for good without WebGL. */
export function FallbackArtifactSvg({ scene }: { scene: Scene3DConfig }) {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={scene.title} className="absolute inset-0 m-auto size-3/5">
      {scene.silhouette.map((shape) => (
        <path
          key={shape.d}
          d={shape.d}
          fill={paint(shape.fill)}
          stroke={paint(shape.stroke)}
          strokeWidth={shape.strokeWidth}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
