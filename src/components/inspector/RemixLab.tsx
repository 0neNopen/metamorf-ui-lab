import { Check, Link2, TriangleAlert } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { originOf, useTheme, type RippleOrigin } from '../../context/ThemeContext';
import { formatColor, readContrast } from '../../themes/contrast';
import { describeLook } from '../../themes/remix';
import type { RemixAxis, ThemeDefinition, ThemeTokens } from '../../themes/types';
import { CopyButton } from '../controls/CopyButton';
import { ThemeSelect } from '../controls/ThemeSelect';
import { ThemeButton } from '../motion/ThemeButton';
import { firstFamily } from './InspectPanel';

const AXES: readonly { axis: RemixAxis; title: string; Sample: (props: { theme: ThemeDefinition }) => ReactNode }[] = [
  { axis: 'palette', title: 'Palette', Sample: PaletteSample },
  { axis: 'surface', title: 'Surface & geometry', Sample: SurfaceSample },
  { axis: 'typography', title: 'Typography', Sample: TypeSample },
  { axis: 'motion', title: 'Motion physics', Sample: MotionSample },
];

const INKS = [
  { ink: 'textPrimary', label: 'Primary text' },
  { ink: 'textSecondary', label: 'Secondary text' },
] as const;

/** The ripple starts where the choice was made. A native list reports no pointer, so its box stands in. */
function centreOf(element: Element): RippleOrigin {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

/** Mixes a theme out of the parts of others. Each choice redraws the whole page at once. */
export function RemixLab() {
  const { theme, effectiveTheme, remix, setRemixAxis, resetRemix } = useTheme();
  const look = describeLook(theme, remix);

  return (
    <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
      <div className="grid min-w-0 grid-cols-1 content-start gap-5 sm:grid-cols-2 lg:col-span-8">
        {AXES.map(({ axis, title, Sample }) => {
          const source = remix?.[axis] ?? theme.id;
          return (
            <section key={axis} data-scroll-anchor aria-label={title} className="surface">
              <div className="surface-body gap-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="title">{title}</h3>
                  <span className="badge">{source === theme.id ? 'Base' : 'Borrowed'}</span>
                </div>
                <ThemeSelect
                  label={`${title} from`}
                  value={source}
                  onChange={(id, select) => setRemixAxis(axis, id, centreOf(select))}
                />
                <Sample theme={effectiveTheme} />
              </div>
            </section>
          );
        })}
      </div>

      <div className="reading-pane min-w-0 lg:col-span-4">
        <h3 className="title">Contrast guard</h3>
        <dl aria-live="polite" className="rule-b mt-4">
          {INKS.map(({ ink, label }) => {
            const { ratio, verdict } = readContrast(effectiveTheme.tokens, ink);
            const Icon = verdict === 'WARN' ? TriangleAlert : Check;
            return (
              <div key={ink} className="rule-t flex items-center justify-between gap-4 py-3">
                <dt className="text-[0.9375rem] leading-snug font-semibold">
                  {label}
                  <span className="tabular block text-[0.8125rem] font-medium text-soft">{ratio.toFixed(2)}:1</span>
                </dt>
                <dd className="badge gap-1.5" data-verdict={verdict}>
                  <Icon size={14} strokeWidth={3} aria-hidden="true" />
                  {verdict}
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="mt-3 text-[0.8125rem] text-soft">
          Each figure is the lowest on the canvas and both surfaces. AA needs 4.5:1, AAA needs 7:1.
        </p>

        <h3 className="title mt-10">This mix</h3>
        <p className="mt-2">{look}.</p>
        <CopyButton
          className="mt-5"
          icon={Link2}
          text={() => window.location.href}
          subject={look}
          label="Copy share link"
          copied="Link copied"
          failed="Copy it from the address bar"
        />
        <ThemeButton
          variant="secondary"
          className="mt-4 min-h-12! w-full"
          disabled={remix === null}
          onClick={(event) => resetRemix(originOf(event))}
        >
          Reset remix
        </ThemeButton>
      </div>
    </div>
  );
}

const CHIPS = [
  'bgCanvas',
  'bgSurface',
  'bgSurfaceAlt',
  'borderColor',
  'textSecondary',
  'textPrimary',
  'accentPrimary',
  'accentSecondary',
  'accentContrast',
] as const satisfies readonly (keyof ThemeTokens)[];

function PaletteSample({ theme: { tokens } }: { theme: ThemeDefinition }) {
  return (
    <Sample caption={`${formatColor(tokens.accentPrimary)} on ${formatColor(tokens.bgCanvas)}`}>
      <span className="sample-frame" aria-hidden="true">
        {CHIPS.map((token) => (
          <span key={token} className="flex-1" style={{ background: tokens[token] }} />
        ))}
      </span>
    </Sample>
  );
}

function SurfaceSample({ theme: { tokens } }: { theme: ThemeDefinition }) {
  return (
    <Sample caption={`${tokens.radiusCard} card, ${tokens.radiusButton} button, ${tokens.borderWidth} edge`}>
      {/* On the canvas, where these surfaces live. A card on its own colour would vanish. */}
      <span className="sample-frame items-center gap-5 px-4" aria-hidden="true">
        <span className="surface h-9! w-16" />
        <span className="btn pointer-events-none min-h-9!" data-variant="secondary">
          <span className="btn-face min-w-16" />
        </span>
      </span>
    </Sample>
  );
}

function TypeSample({ theme: { tokens } }: { theme: ThemeDefinition }) {
  return (
    <Sample caption={`${firstFamily(tokens.fontDisplay)}, ${firstFamily(tokens.fontBody)}`}>
      <span className="specimen-title h-full! overflow-x-clip" aria-hidden="true">
        Hamburg 09
      </span>
    </Sample>
  );
}

/** Sends a marker across on the theme's own curve. The page is already moving to that curve, so no copy is needed. */
function MotionSample({ theme: { motion } }: { theme: ThemeDefinition }) {
  const [sent, setSent] = useState(false);
  return (
    <Sample caption={motion.label}>
      <button
        type="button"
        className="runway"
        aria-label="Play the motion curve"
        data-sent={sent}
        onClick={() => setSent(!sent)}
      >
        <span className="runway-marker" />
      </button>
    </Sample>
  );
}

function Sample({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="mt-auto">
      <div className="h-14">{children}</div>
      <p className="meta mt-3">{caption}</p>
    </div>
  );
}
