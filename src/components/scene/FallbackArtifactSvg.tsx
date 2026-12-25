import { TOKEN_VARIABLES } from '../../themes/css';
import type { Scene3DConfig, ThemeTokens } from '../../themes/types';

const paint = (token?: keyof ThemeTokens) => (token ? `var(${TOKEN_VARIABLES[token]})` : 'none');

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
