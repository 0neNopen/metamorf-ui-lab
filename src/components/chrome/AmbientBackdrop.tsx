import { useId, type ReactNode } from 'react';
import { useStudioSettings } from '../../context/StudioSettingsContext';
import { useTheme } from '../../context/ThemeContext';
import type { BackdropPattern } from '../../themes/types';

/** Fills its frame with a named SVG pattern. The names are unique, because a page can show a pattern twice. */
function Tile({ id, opacity }: { id: string; opacity: number }) {
  return <rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />;
}

/** Column rules on the same container as the page, so cards and lines share their edges. */
function SwissGrid() {
  const id = useId();
  return (
    <div className="mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <svg width="100%" height="100%" className="overflow-visible" stroke="var(--text-primary)">
        <defs>
          <pattern id={`${id}-columns-12`} width={1 / 12} height="1">
            <line x1="0.5" x2="0.5" y1="0" y2="4000" />
          </pattern>
          <pattern id={`${id}-columns-4`} width={1 / 4} height="1">
            <line x1="0.5" x2="0.5" y1="0" y2="4000" />
          </pattern>
        </defs>
        <g opacity="0.09" stroke="none">
          <rect className="max-lg:hidden" width="100%" height="100%" fill={`url(#${id}-columns-12)`} />
          <rect className="lg:hidden" width="100%" height="100%" fill={`url(#${id}-columns-4)`} />
        </g>
        <line x1="100%" x2="100%" y1="0" y2="100%" opacity="0.09" />
      </svg>
    </div>
  );
}

/** Hard-edged stone slabs behind the panes. Blur needs something with edges to bend. */
function OpticalGrid() {
  const id = useId();
  return (
    <svg width="100%" height="100%">
      <defs>
        <pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse">
          <path d="M72 0.5H0.5V72" fill="none" stroke="var(--text-primary)" />
        </pattern>
      </defs>
      <g fill="var(--text-primary)">
        <circle cx="86%" cy="26%" r="17rem" opacity="0.055" />
        <rect x="-2%" y="56%" width="44%" height="15rem" opacity="0.06" />
        <rect x="46%" y="0" width="1.5rem" height="100%" opacity="0.08" />
        <circle cx="12%" cy="18%" r="7rem" opacity="0.07" />
        <rect x="62%" y="74%" width="30%" height="5rem" opacity="0.09" />
      </g>
      <Tile id={id} opacity={0.07} />
    </svg>
  );
}

function CyberCrosshair() {
  const id = useId();
  return (
    <svg width="100%" height="100%">
      <defs>
        <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
          <path d="M48.5 43V54M43 48.5H54" stroke="var(--text-primary)" fill="none" />
          <path
            d="M0 0h1v1H0zM24 0h1v1h-1zM48 0h1v1h-1zM72 0h1v1h-1zM0 24h1v1H0zM0 48h1v1H0zM0 72h1v1H0zM24 24h1v1h-1zM72 24h1v1h-1zM24 72h1v1h-1zM72 72h1v1h-1z"
            fill="var(--text-primary)"
          />
        </pattern>
      </defs>
      <Tile id={id} opacity={0.12} />
    </svg>
  );
}

function PixelDots() {
  const id = useId();
  return (
    <svg width="100%" height="100%" shapeRendering="crispEdges">
      <defs>
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="3" height="3" fill="var(--bg-surface-alt)" />
          <rect x="12" y="12" width="3" height="3" fill="var(--bg-surface)" />
        </pattern>
      </defs>
      <Tile id={id} opacity={1} />
    </svg>
  );
}

function PaperGrain() {
  const id = useId();
  return (
    <svg width="100%" height="100%">
      <defs>
        <filter id={`${id}-noise`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          {/* Monochrome: drop the noise colour and keep it only as black ink of varying density. */}
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.9 0 0 0 -0.45" />
        </filter>
        <pattern id={`${id}-tile`} width="320" height="320" patternUnits="userSpaceOnUse">
          <rect width="320" height="320" filter={`url(#${id}-noise)`} />
        </pattern>
      </defs>
      <Tile id={`${id}-tile`} opacity={0.03} />
    </svg>
  );
}

function CrtScanlines() {
  const id = useId();
  return (
    <svg width="100%" height="100%" shapeRendering="crispEdges">
      <defs>
        <pattern id={id} width="8" height="3" patternUnits="userSpaceOnUse">
          <rect width="8" height="1" fill="var(--text-primary)" />
        </pattern>
      </defs>
      <Tile id={id} opacity={0.05} />
    </svg>
  );
}

/** Construction lines: a square field, the arc drawn inside it, and a registration circle at each crossing. */
function BauhausGeo() {
  const id = useId();
  return (
    <svg width="100%" height="100%">
      <defs>
        <pattern id={id} width="280" height="280" patternUnits="userSpaceOnUse" fill="none" strokeWidth="2">
          <path d="M1 0V280M0 1H280" stroke="var(--text-primary)" />
          <path d="M1 141a140 140 0 0 0 140 140M141 1a140 140 0 0 0 140 140" stroke="var(--accent-primary)" />
          <circle cx="141" cy="141" r="26" stroke="var(--accent-secondary)" />
          <path d="M141 103V179M103 141H179" stroke="var(--accent-secondary)" />
        </pattern>
      </defs>
      <Tile id={id} opacity={0.08} />
    </svg>
  );
}

function BlueprintGrid() {
  const id = useId();
  return (
    <svg width="100%" height="100%" stroke="var(--text-primary)" fill="none">
      <defs>
        <pattern id={`${id}-minor`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0.5H0.5V16" />
        </pattern>
        <pattern id={`${id}-major`} width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M64 0.5H0.5V64" />
        </pattern>
      </defs>
      <g stroke="none">
        {/* Every fourth line gets both. Together they stay dark enough for text that crosses them. */}
        <Tile id={`${id}-minor`} opacity={0.08} />
        <Tile id={`${id}-major`} opacity={0.11} />
      </g>
    </svg>
  );
}

/** Two dots per tile put the rows at 45 degrees, and the turn keeps the screen off the page's own axes. */
function RisoHalftone() {
  const id = useId();
  return (
    <svg width="100%" height="100%">
      <defs>
        <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
          <path
            d="M0.65 2.25a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0zM5.15 6.75a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0z"
            fill="var(--accent-secondary)"
          />
        </pattern>
      </defs>
      <Tile id={id} opacity={0.07} />
    </svg>
  );
}

/** A lattice of tall diamonds, each holding a fan that opens from its lower point. */
function DecoFan() {
  const id = useId();
  return (
    <svg width="100%" height="100%">
      <defs>
        <pattern id={id} width="112" height="176" patternUnits="userSpaceOnUse">
          <path
            d="M56 0L112 88L56 176L0 88ZM56 176V0M56 176L37 29M56 176L19 59M56 176L75 29M56 176L93 59"
            fill="none"
            stroke="var(--text-primary)"
          />
        </pattern>
      </defs>
      <Tile id={id} opacity={0.07} />
    </svg>
  );
}

const PATTERNS: Record<BackdropPattern, { render: () => ReactNode; overlay?: boolean }> = {
  none: { render: () => null },
  'swiss-grid': { render: SwissGrid },
  'optical-grid': { render: OpticalGrid },
  'cyber-crosshair': { render: CyberCrosshair },
  'pixel-dots': { render: PixelDots },
  'paper-grain': { render: PaperGrain },
  // Scanlines belong to the glass in front of the picture, so they sit over the content.
  'crt-scanlines': { render: CrtScanlines, overlay: true },
  'bauhaus-geo': { render: BauhausGeo },
  'blueprint-grid': { render: BlueprintGrid },
  'riso-halftone': { render: RisoHalftone },
  'deco-fan': { render: DecoFan },
};

/** Architectural texture drawn only with inline SVG patterns, over whatever box `className` places it in. */
export function Backdrop({ pattern, className }: { pattern: BackdropPattern; className: string }) {
  const { settings } = useStudioSettings();
  const { render: Pattern, overlay } = PATTERNS[pattern];
  if (!settings.texture) return null;

  return (
    <div aria-hidden="true" className={`pointer-events-none inset-0 ${overlay ? 'z-50' : '-z-10'} ${className}`}>
      <Pattern />
    </div>
  );
}

export function AmbientBackdrop() {
  return <Backdrop pattern={useTheme().effectiveTheme.backdropPattern} className="fixed" />;
}
