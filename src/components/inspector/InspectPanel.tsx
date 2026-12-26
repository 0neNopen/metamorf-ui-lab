import { Download } from 'lucide-react';
import { useState } from 'react';
import { useSpatialStage } from '../../context/SpatialStageContext';
import { useTheme } from '../../context/ThemeContext';
import type { PosterFormat } from '../../lib/poster';
import { contrastRatio, formatColor, wcagLevel } from '../../themes/contrast';
import { TOKEN_VARIABLES } from '../../themes/css';
import { EXPORT_FORMATS, type ExportFormat } from '../../themes/exporters';
import { describeLook } from '../../themes/remix';
import type { ThemeDefinition, ThemeTokens } from '../../themes/types';
import { CopyButton } from '../controls/CopyButton';
import { SegmentedControl } from '../controls/SegmentedControl';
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

export const firstFamily = (stack: string) => stack.split(',')[0].replaceAll("'", '');

/** The tokens on screen, measured live, with a one-click export in three formats. */
export function InspectPanel() {
  const { effectiveTheme } = useTheme();
  const { tokens } = effectiveTheme;

  return (
    <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
      <div className="reading-pane min-w-0 lg:col-span-7">
        <h3 data-scroll-anchor className="title">
          Colour and contrast
        </h3>
        <ul className="rule-b mt-4">
          {COLOR_ROWS.map((row) => (
            <ColorRow key={row.token} theme={effectiveTheme} {...row} />
          ))}
        </ul>

        <h3 data-scroll-anchor className="title mt-12">
          Typefaces
        </h3>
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

      <div className="reading-pane min-w-0 lg:col-span-5">
        <h3 data-scroll-anchor className="title">
          Geometry and depth
        </h3>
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

        <Export />
        <PosterStudio key={effectiveTheme.id} />
      </div>
    </div>
  );
}

const POSTER_FORMATS = [
  { value: 'portrait', label: <>Portrait <span className="block font-mono text-xs">(1080×1350)</span></> },
  { value: 'landscape', label: <>Landscape <span className="block font-mono text-xs">(1600×900)</span></> },
] as const;

function PosterStudio() {
  const { effectiveTheme, remix } = useTheme();
  const { captureSnapshotRef } = useSpatialStage().signals;
  const [format, setFormat] = useState<PosterFormat>('portrait');
  const [status, setStatus] = useState('');
  const busy = status === 'Rendering…';

  async function download() {
    setStatus('Rendering…');
    try {
      const snapshot = captureSnapshotRef.current();
      const { downloadPoster } = await import('../../lib/poster');
      await downloadPoster(effectiveTheme, remix, format, snapshot);
      setStatus('Downloaded');
    } catch {
      setStatus('Could not export the poster. Try again.');
    }
  }

  return (
    <div className="poster-studio rule-t mt-10 pt-6">
      <h3 data-scroll-anchor className="title">Exhibition Poster Studio</h3>
      <p className="mt-2 text-sm">
        Take home {remix ? 'your remix' : effectiveTheme.name} with its sculpture, type and colour readings.
      </p>
      <SegmentedControl label="Poster format" className="mt-4 w-full" options={POSTER_FORMATS}
        value={format} onChange={(next) => { setFormat(next); if (!busy) setStatus(''); }} />
      <ThemeButton className="mt-4 w-full min-h-12!" disabled={busy} aria-busy={busy} onClick={download}>
        <Download size={18} aria-hidden className="shrink-0" />
        <span>Download specimen poster (PNG)</span>
      </ThemeButton>
      <p role="status" className="meta mt-2 min-h-5">{status}</p>
    </div>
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

const FORMAT_OPTIONS = EXPORT_FORMATS.map(({ value, label, detail }) => ({
  value,
  // On phones the second half takes a line of its own, so that all three fit side by side.
  label: (
    <span className="text-center leading-tight">
      {label}
      <span className="max-sm:block">{detail}</span>
    </span>
  ),
}));

function Export() {
  const { theme, effectiveTheme, remix } = useTheme();
  const [format, setFormat] = useState<ExportFormat>('css');
  const { noun, build } = EXPORT_FORMATS.find(({ value }) => value === format) ?? EXPORT_FORMATS[0];
  const look = describeLook(theme, remix);
  const code = build(effectiveTheme, look);

  return (
    <div className="mt-12">
      <h3 data-scroll-anchor className="title">
        Export
      </h3>
      <SegmentedControl
        label="Export format"
        className="mt-4 w-full"
        options={FORMAT_OPTIONS}
        value={format}
        onChange={setFormat}
      />
      <pre
        data-lenis-prevent
        tabIndex={0}
        aria-label={`${noun} for ${look}`}
        className="well mt-3 h-72 overflow-auto p-4 font-mono text-[0.8125rem] leading-relaxed"
      >
        <code>{code}</code>
      </pre>
      <CopyButton
        className="mt-4"
        text={() => code}
        subject={`${format} ${look}`}
        label={`Copy ${noun}`}
        copied="Copied"
        failed="Select the block and copy"
      />
    </div>
  );
}
