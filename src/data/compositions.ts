export const STEPS_PER_BAR = 16;

export interface Voice {
  name: string;
  /** One bar of sixteenth notes. `x` strikes, `.` rests. */
  pattern: string;
  /** Where the voice sits on the display: 0 is the lowest band, 1 the highest. */
  band: number;
  width: number;
  /** Envelope decay per second. Higher is shorter. */
  decay: number;
  gain: number;
}

export interface Composition {
  title: string;
  key: string;
  bpm: number;
  /** Seconds. */
  duration: number;
  voices: readonly Voice[];
}

export const COMPOSITIONS: readonly Composition[] = [
  {
    title: 'Raster Study No. 4',
    key: 'D minor',
    bpm: 112,
    duration: 144,
    voices: [
      { name: 'Hat', pattern: 'x.x.x.x.x.x.x.xx', band: 0.88, width: 0.12, decay: 11, gain: 0.62 },
      { name: 'Chord', pattern: 'x.....x.....x...', band: 0.56, width: 0.2, decay: 2.4, gain: 0.78 },
      { name: 'Bass', pattern: '..x...x...x..x..', band: 0.26, width: 0.13, decay: 4, gain: 0.9 },
      { name: 'Kick', pattern: 'x...x...x...x...', band: 0.06, width: 0.11, decay: 7, gain: 1 },
    ],
  },
  {
    title: 'Kontor After Hours',
    key: 'F♯ minor',
    bpm: 84,
    duration: 188,
    voices: [
      { name: 'Brush', pattern: '..x...x...x...x.', band: 0.84, width: 0.16, decay: 6, gain: 0.5 },
      { name: 'Keys', pattern: '....x.......x..x', band: 0.52, width: 0.22, decay: 1.7, gain: 0.85 },
      { name: 'Bass', pattern: 'x..x....x..x....', band: 0.22, width: 0.14, decay: 2.6, gain: 0.95 },
      { name: 'Kick', pattern: 'x.....x.x.......', band: 0.05, width: 0.1, decay: 6, gain: 0.9 },
    ],
  },
  {
    title: 'Ferrite',
    key: 'A Phrygian',
    bpm: 128,
    duration: 172,
    voices: [
      { name: 'Hat', pattern: '.x.x.x.x.x.x.xxx', band: 0.92, width: 0.1, decay: 14, gain: 0.7 },
      { name: 'Lead', pattern: 'x..x..x.x..x..x.', band: 0.64, width: 0.12, decay: 5, gain: 0.95 },
      { name: 'Bass', pattern: '.xx..xx..xx..xx.', band: 0.3, width: 0.12, decay: 6, gain: 0.9 },
      { name: 'Kick', pattern: 'x...x...x...x.x.', band: 0.07, width: 0.12, decay: 8, gain: 1 },
    ],
  },
  {
    title: 'Low Tide Relay',
    key: 'G Dorian',
    bpm: 72,
    duration: 216,
    voices: [
      { name: 'Noise', pattern: 'x.x...x...x.x...', band: 0.8, width: 0.22, decay: 3, gain: 0.42 },
      { name: 'Bell', pattern: '......x.....x...', band: 0.62, width: 0.08, decay: 1.4, gain: 1 },
      { name: 'Drone', pattern: 'x...............', band: 0.34, width: 0.24, decay: 0.55, gain: 0.8 },
      { name: 'Pulse', pattern: 'x.......x.......', band: 0.08, width: 0.12, decay: 3, gain: 0.85 },
    ],
  },
];

const secondsPerStep = (track: Composition) => 60 / track.bpm / 4;

export function stepAt(track: Composition, time: number): number {
  return Math.floor(time / secondsPerStep(track)) % STEPS_PER_BAR;
}

/**
 * Writes band levels (0 to 1) for one moment of a track into `out`. It is a pure function of time:
 * scrubbing back to a position always draws the same picture.
 */
export function sampleSpectrum(track: Composition, time: number, out: Float32Array, count: number): void {
  out.fill(0);
  const stepLength = secondsPerStep(track);
  const step = Math.floor(time / stepLength);
  const intoStep = time - step * stepLength;

  for (const voice of track.voices) {
    let stepsAgo = 0;
    while (stepsAgo < STEPS_PER_BAR && voice.pattern[(step - stepsAgo) % STEPS_PER_BAR] !== 'x') {
      stepsAgo += 1;
      if (stepsAgo > step) break;
    }
    if (stepsAgo > step || stepsAgo === STEPS_PER_BAR) continue;

    const level = voice.gain * Math.exp(-voice.decay * (stepsAgo * stepLength + intoStep));
    for (let index = 0; index < count; index += 1) {
      const distance = (index / Math.max(1, count - 1) - voice.band) / voice.width;
      out[index] += level * Math.exp(-distance * distance);
    }
  }

  for (let index = 0; index < count; index += 1) {
    // Neighbouring bands never move in lockstep on a real analyser.
    const ripple = 0.76 + 0.24 * Math.sin(index * 2.4 + time * 5.2);
    out[index] = Math.min(1, out[index] * ripple);
  }
}
