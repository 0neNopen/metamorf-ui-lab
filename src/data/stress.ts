import { COMPOSITIONS, type Composition } from './compositions';
import { TELEMETRY, type TelemetrySet, type Timeframe } from './telemetry';

export const STRESS_MODES = [
  { value: 'normal', label: 'Normal' },
  { value: 'long-copy', label: 'Long Copy' },
  { value: 'error-storm', label: 'Error Storm' },
  { value: 'dense-data', label: 'Dense Data' },
] as const;

export type StressMode = (typeof STRESS_MODES)[number]['value'];
export interface StressProps { stressMode: StressMode }

export const ACCESS = {
  normal: { email: '', passphrase: '' },
  'long-copy': {
    email: 'ausstellungsplanung.dokumentation+archiv@gestaltungsmuseum.example.org',
    passphrase: '',
  },
  'error-storm': { email: 'archive@', passphrase: 'short' },
  'dense-data': { email: 'editor+01842@lab.example', passphrase: '' },
};

const patterns = ['xxxxxxxxxxxxxxxx', 'xx.xxx.xxx.xxx.x', 'x.xx.xx.x.xx.xxx', 'xx..x.xxx..xx.x.'];
export const TRACKS: Record<StressMode, readonly Composition[]> = {
  normal: COMPOSITIONS,
  'long-copy': COMPOSITIONS.map(track => ({
    ...track, title: `${track.title} — Schallplattenaufzeichnungsverfahren, an extended study for two tape machines and a room microphone`,
  })),
  'error-storm': COMPOSITIONS,
  'dense-data': COMPOSITIONS.map((track, i) => ({
    ...track,
    bpm: 176 + i * 8,
    voices: [
      ...track.voices.map((voice, j) => ({ ...voice, pattern: patterns[j] })),
      { ...track.voices[0], name: 'Air', pattern: '.xx.xx.xx.xx.xxx', band: 0.72 },
      { ...track.voices[2], name: 'Sub', pattern: 'x.x.xxx.x.x.xxx.', band: 0.16 },
    ],
  })),
};

export const DECK_NOTES = {
  'long-copy': [
    'An exhibition label has to travel from the reading room to the smallest catalogue card. In the German edition, Gestaltungsgeschichtsschreibung alone takes most of a line.',
    'The same sheet carries a short inventory number, a two-line credit and a lender’s full institutional name. Each edge still needs enough space to separate the notes from the object.',
    'Watch the distance between letters in Ausstellungsgestaltungsabteilung. Set the word beside a date, a price and a line of small-print reproduction rights.',
    'Try stepping through the archive at reading speed, then in rapid succession. The next label should be legible as soon as the object comes to rest.',
  ],
  'error-storm': [
    'The acquisition date is missing. Verify the catalogue entry before publication.',
    'The paper sample is unavailable. Hold the print run until a replacement arrives.',
    'Two glyphs failed the type proof. Check the extended character set.',
    'The motion study is incomplete. Attach a reduced-motion proof.',
  ],
};

/** Apportion a period total without losing visits to rounding. */
function distribute(weights: number[], total: number) {
  const sum = weights.reduce((a, b) => a + b);
  let cumulative = 0;
  let assigned = 0;
  return weights.map(weight => {
    cumulative += weight;
    const count = Math.round(total * cumulative / sum) - assigned;
    assigned += count;
    return count;
  });
}

function readings(dense: boolean): Record<Timeframe, TelemetrySet> {
  const days = distribute(Array.from({ length: 30 }, (_, i) => {
    if (dense) return [72, 99, 93, 100, 88, 64, 97][i % 7];
    return i < 20 ? 35 - i : 31 - i;
  }), dense ? 1_482_910 : 8_124);
  const hours = distribute(TELEMETRY['24H'].points.map(p => p.visits), days[29]);
  const series = (period: Timeframe, counts: number[], previousVisits: number): TelemetrySet => ({
    points: TELEMETRY[period].points.map((point, i) => ({ ...point, visits: counts[i] })),
    visits: counts.reduce((a, b) => a + b),
    previousVisits,
    themesPerVisit: dense ? 14.8 : 1.1,
    dwellSeconds: dense ? 1183 : 9,
  });
  return {
    '30D': series('30D', days, dense ? 951_490 : 42_310),
    '7D': series('7D', days.slice(-7), days.slice(-14, -7).reduce((a, b) => a + b)),
    '24H': series('24H', hours, days[28]),
  };
}

export const VISITORS: Record<StressMode, Record<Timeframe, TelemetrySet>> = {
  normal: TELEMETRY,
  'long-copy': TELEMETRY,
  'error-storm': readings(false),
  'dense-data': readings(true),
};
