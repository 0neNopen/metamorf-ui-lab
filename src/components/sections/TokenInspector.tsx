import { Check, Copy, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { copyText } from '../../lib/clipboard';
import { contrastRatio, formatColor, wcagLevel } from '../../themes/contrast';
import { buildRootCss, TOKEN_VARIABLES } from '../../themes/css';
import type { ThemeDefinition, ThemeTokens } from '../../themes/types';
import { KineticHeading } from '../motion/KineticHeading';
import { ThemeButton } from '../motion/ThemeButton';

type ColorToken =
  | 'bgCanvas'
  | 'bgSurface'
  | 'bgSurfaceAlt'
  | 'textPrimary'
  | 'textSecondary'
  | 'accentPrimary'
  | 'accentSecondary'
  | 'accentContrast'
  | 'borderColor';

/** Each colour is measured in the pairing it is used in. */
const COLOR_ROWS: readonly {
  token: ColorToken;
  foreground: ColorToken;
  background: ColorToken;
  pairing: string;
  /** AA and AAA are text criteria, so a border shows its ratio without a verdict. */
  decorative?: boolean;
}[] = [
  { token: 'bgCanvas', foreground: 'textPrimary', background: 'bgCanvas', pairing: 'under primary text' },
  { token: 'bgSurface', foreground: 'textPrimary', background: 'bgSurface', pairing: 'under primary text' },
  { token: 'bgSurfaceAlt', foreground: 'textPrimary', background: 'bgSurfaceAlt', pairing: 'under primary text' },
  { token: 'textPrimary', foreground: 'textPrimary', background: 'bgSurface', pairing: 'on surface' },
  { token: 'textSecondary', foreground: 'textSecondary', background: 'bgSurface', pairing: 'on surface' },
  { token: 'accentPrimary', foreground: 'accentPrimary', background: 'bgSurface', pairing: 'on surface' },
  { token: 'accentSecondary', foreground: 'accentSecondary', background: 'bgSurface', pairing: 'on surface' },
  { token: 'accentContrast', foreground: 'accentContrast', background: 'accentPrimary', pairing: 'on accent' },
  {
    token: 'borderColor',
    foreground: 'borderColor',
    background: 'bgSurface',
    pairing: 'decorative edge',
    decorative: true,
  },
];

const FONT_ROWS: readonly { token: keyof ThemeTokens; role: string; sample: string; className: string }[] = [
  { token: 'fontDisplay', role: 'Display', sample: 'Hamburgefonts', className: 'title-lg' },
  { token: 'fontBody', role: 'Body', sample: 'The quick brown fox jumps over 13 lazy dogs.', className: 'text-lg' },
  { token: 'fontMono', role: 'Mono', sample: '0123456789 {} [] => ;', className: 'font-mono text-lg' },
];

const GEOMETRY_ROWS: readonly (keyof ThemeTokens)[] = [
  'radiusCard',
  'radiusButton',
  'borderWidth',
  'backdropBlur',
  'shadowCard',
  'shadowHover',
];

const firstFamily = (stack: string) => stack.split(',')[0].replaceAll("'", '');

/** Zone 3: the active theme's tokens, measured live, with a one-click `:root` export. */
export function TokenInspector() {
  const { theme } = useTheme();
  const { tokens } = theme;

  return (
    <section id="inspector" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 md:pb-24 lg:px-8">
      <div data-scroll-anchor className="rule-t grid items-end gap-x-10 gap-y-4 pt-10 md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="meta text-ink">04 / Tokens</p>
          <KineticHeading as="h2" text="Token inspector" className="title-lg mt-4" />
        </div>
        <p className="max-w-[55ch] lg:col-span-5">
          These values are drawing the page you are looking at. Contrast is calculated here, in your browser, from the
          WCAG 2.1 luminance formula.
        </p>
      </div>

      <div className="mt-10 grid gap-x-10 gap-y-12 md:mt-14 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h3 className="title">Colour and contrast</h3>
          <ul className="rule-b mt-4">
            {COLOR_ROWS.map((row) => (
              <ColorRow key={row.token} theme={theme} {...row} />
            ))}
          </ul>

          <h3 className="title mt-12">Typefaces</h3>
          <ul className="rule-b mt-4">
            {FONT_ROWS.map(({ token, role, sample, className }) => (
              <li key={token} className="rule-t grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <span>
                  <span className="block text-sm font-semibold">{role}</span>
                  <span className="meta block">{firstFamily(tokens[token])}</span>
                </span>
                <span className={`min-w-0 break-words ${className}`}>{sample}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <h3 className="title">Geometry and depth</h3>
          <div className="mt-4 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-6 gap-y-2">
            {/* A bare surface, so radius, border and shadow can be read without content on top. */}
            <div className="surface mt-2 h-28! w-26" aria-hidden="true" />
            <dl className="rule-b self-start">
              {GEOMETRY_ROWS.slice(0, 4).map((token) => (
                <GeometryRow key={token} name={TOKEN_VARIABLES[token]} value={tokens[token]} />
              ))}
            </dl>
          </div>
          <dl className="mt-4">
            {GEOMETRY_ROWS.slice(4).map((token) => (
              <GeometryRow key={token} name={TOKEN_VARIABLES[token]} value={tokens[token]} />
            ))}
          </dl>

          <CssExport key={theme.id} theme={theme} />
        </div>
      </div>
    </section>
  );
}

function GeometryRow({ name, value }: { name: string; value: string }) {
  return (
    <div className="rule-t flex flex-wrap justify-between gap-x-4 py-2">
      <dt className="font-mono text-[0.8125rem] font-medium">{name}</dt>
      <dd className="font-mono text-[0.8125rem] break-words text-soft">{value}</dd>
    </div>
  );
}

function ColorRow({
  theme: { tokens },
  token,
  foreground,
  background,
  pairing,
  decorative = false,
}: { theme: ThemeDefinition } & (typeof COLOR_ROWS)[number]) {
  const ratio = contrastRatio(tokens[foreground], tokens[background], tokens.bgCanvas);
  return (
    <li className="rule-t grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-4 py-2.5">
      <span className="swatch" aria-hidden="true">
        <span style={{ background: tokens[token] }} />
      </span>
      <span className="min-w-0">
        <span className="block font-mono text-sm leading-snug font-bold">{formatColor(tokens[token])}</span>
        <span className="block font-mono text-[0.8125rem] leading-snug text-soft">{TOKEN_VARIABLES[token]}</span>
      </span>
      <span className="text-end">
        <span className="tabular block text-sm leading-snug font-semibold">
          {ratio.toFixed(2)}:1 {!decorative && <span className="meta text-ink">{wcagLevel(ratio)}</span>}
        </span>
        <span className="block text-[0.8125rem] leading-snug text-soft">{pairing}</span>
      </span>
    </li>
  );
}

type CopyState = 'ready' | 'copied' | 'failed';

const COPY_LABELS: Record<CopyState, string> = {
  ready: 'Copy CSS variables',
  copied: 'Copied',
  failed: 'Select the block and copy',
};

function CssExport({ theme }: { theme: ThemeDefinition }) {
  const [state, setState] = useState<CopyState>('ready');
  const css = buildRootCss(theme);

  useEffect(() => {
    if (state === 'ready') return;
    const timer = window.setTimeout(() => setState('ready'), 2400);
    return () => window.clearTimeout(timer);
  }, [state]);

  const Icon = state === 'copied' ? Check : state === 'failed' ? TriangleAlert : Copy;

  return (
    <div className="mt-12">
      <h3 className="title">Export</h3>
      <pre
        data-lenis-prevent
        tabIndex={0}
        aria-label={`CSS variables for ${theme.name}`}
        className="well mt-4 max-h-72 overflow-auto p-4 font-mono text-[0.8125rem] leading-relaxed"
      >
        <code>{css}</code>
      </pre>
      <ThemeButton
        className="mt-4 w-full min-h-12!"
        onClick={async () => setState((await copyText(css)) ? 'copied' : 'failed')}
      >
        <Icon size={17} strokeWidth={2.5} aria-hidden="true" />
        <span aria-live="polite">{COPY_LABELS[state]}</span>
      </ThemeButton>
    </div>
  );
}
