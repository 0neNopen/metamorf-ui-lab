/**
 * Sample visitor figures for the metrics widget. The three ranges agree with each other: the hours
 * add up to the last day, and the last seven days are the end of the thirty.
 */

const HOURS = [
  12, 8, 5, 4, 6, 11, 24, 46, 78, 104, 131, 142, 128, 119, 146, 163, 171, 158, 134, 117, 96, 72, 44, 23,
];

const DAYS = [
  1641, 1702, 1210, 1184, 1302, 1377, 1421, 1688, 1745, 1256, 1233, 1318, 1402, 1466, 1722, 1803, 1291, 1275, 1360,
  1448, 1519, 1791, 1866, 1334, 1312, 1398, 1475, 1562, 1840, 1942,
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export type Timeframe = '24H' | '7D' | '30D';

export interface TelemetryPoint {
  label: string;
  /** Axis text. Empty where a label would crowd its neighbours. */
  tick: string;
  visits: number;
}

export interface TelemetrySet {
  points: readonly TelemetryPoint[];
  visits: number;
  /** Visits in the period before this one, for the change figure. */
  previousVisits: number;
  themesPerVisit: number;
  /** Median, in seconds. */
  dwellSeconds: number;
}

const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);

export const TELEMETRY: Record<Timeframe, TelemetrySet> = {
  '24H': {
    points: HOURS.map((visits, hour) => {
      const label = `${String(hour).padStart(2, '0')}:00`;
      return { label, tick: hour % 6 === 0 ? label : '', visits };
    }),
    visits: total(HOURS),
    previousVisits: DAYS[DAYS.length - 2],
    themesPerVisit: 5.2,
    dwellSeconds: 252,
  },
  '7D': {
    points: DAYS.slice(-7).map((visits, index) => ({ label: WEEKDAYS[index], tick: WEEKDAYS[index], visits })),
    visits: total(DAYS.slice(-7)),
    previousVisits: total(DAYS.slice(-14, -7)),
    themesPerVisit: 4.8,
    dwellSeconds: 236,
  },
  '30D': {
    points: DAYS.map((visits, index) => {
      const day = index + 1;
      return { label: `Day ${day}`, tick: day === 1 || day % 10 === 0 ? `Day ${day}` : '', visits };
    }),
    visits: total(DAYS),
    previousVisits: 42310,
    themesPerVisit: 4.5,
    dwellSeconds: 221,
  },
};

/** Round axis steps (1, 2 or 5 times a power of ten), covering the peak in at most four intervals. */
export function axisTicks(peak: number): number[] {
  const rough = peak / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= rough) ?? peak;
  const count = Math.ceil(peak / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
