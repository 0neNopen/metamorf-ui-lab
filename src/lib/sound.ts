import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { SoundProfile } from '../themes/types';

/**
 * The studio's interface sounds, synthesised on the spot. There are no audio files, and there is no
 * audio context either until the first sound after a visitor has turned sound on.
 */

/** A tap answers a press. A switch is the short signature of a theme as it arrives. */
export type Cue = 'tap' | 'switch';

interface Voice {
  wave: OscillatorType | 'noise';
  /** Pitch at the start and at the end, in Hz. Noise has none, so this is where its filter listens. */
  from: number;
  to: number;
  /** Peak gain. Voices that overlap stay under 0.08 together. */
  peak: number;
  /** Milliseconds from the peak to silence, on an exponential curve. */
  decay: number;
  /** Milliseconds before it starts. */
  delay?: number;
  /** Low-pass cutoff in Hz, which takes the edge off a hard wave. */
  soften?: number;
}

const RECIPES: Record<SoundProfile, Record<Cue, readonly Voice[]>> = {
  // A pencil set down on a desk, and a camera shutter that opens and closes.
  'editorial-click': {
    tap: [
      { wave: 'noise', from: 3600, to: 2600, peak: 0.058, decay: 16 },
      { wave: 'sine', from: 1900, to: 1300, peak: 0.02, decay: 20 },
    ],
    switch: [
      { wave: 'noise', from: 3400, to: 2600, peak: 0.058, decay: 20 },
      { wave: 'noise', from: 2300, to: 1500, peak: 0.056, decay: 34, delay: 40 },
      { wave: 'sine', from: 1250, to: 820, peak: 0.02, decay: 34, delay: 40 },
    ],
  },
  // A heavy block put down on wood.
  'brutal-thud': {
    tap: [
      { wave: 'square', from: 230, to: 70, peak: 0.054, decay: 34, soften: 800 },
      { wave: 'noise', from: 1100, to: 600, peak: 0.026, decay: 16 },
    ],
    switch: [
      { wave: 'square', from: 190, to: 50, peak: 0.054, decay: 85, soften: 700 },
      { wave: 'noise', from: 900, to: 400, peak: 0.026, decay: 28 },
    ],
  },
  // A fingernail on the rim of a glass. The upper partial is out of tune, as it is in real glass.
  'glass-ping': {
    tap: [
      { wave: 'sine', from: 1976, to: 1976, peak: 0.032, decay: 22 },
      { wave: 'sine', from: 5390, to: 5390, peak: 0.01, decay: 16 },
    ],
    switch: [
      { wave: 'sine', from: 1319, to: 1319, peak: 0.04, decay: 22 },
      { wave: 'sine', from: 1976, to: 1976, peak: 0.032, decay: 40, delay: 24 },
      { wave: 'sine', from: 5390, to: 5390, peak: 0.008, decay: 18, delay: 24 },
    ],
  },
  // Soft clay letting go of a thumb. The pitch rises as the hollow closes.
  'clay-pop': {
    tap: [{ wave: 'sine', from: 290, to: 640, peak: 0.064, decay: 30 }],
    switch: [
      { wave: 'sine', from: 230, to: 520, peak: 0.06, decay: 40 },
      { wave: 'sine', from: 340, to: 790, peak: 0.054, decay: 46, delay: 38 },
    ],
  },
  // Relay contacts closing over a short hum of the coil.
  'hardware-relay': {
    tap: [
      { wave: 'noise', from: 4200, to: 3600, peak: 0.054, decay: 18 },
      { wave: 'square', from: 150, to: 110, peak: 0.026, decay: 22, delay: 4, soften: 1400 },
    ],
    switch: [
      { wave: 'noise', from: 4400, to: 3800, peak: 0.056, decay: 18 },
      { wave: 'square', from: 120, to: 100, peak: 0.022, decay: 80, delay: 3, soften: 1200 },
      { wave: 'noise', from: 2900, to: 2300, peak: 0.07, decay: 28, delay: 50 },
    ],
  },
  // Two or three steps of a square wave, the way a cartridge confirms a menu choice.
  'pixel-blip': {
    tap: [
      { wave: 'square', from: 523, to: 523, peak: 0.04, decay: 15, soften: 900 },
      { wave: 'square', from: 698, to: 698, peak: 0.04, decay: 15, delay: 14, soften: 900 },
    ],
    switch: [
      { wave: 'square', from: 349, to: 349, peak: 0.04, decay: 22, soften: 1000 },
      { wave: 'square', from: 523, to: 523, peak: 0.04, decay: 22, delay: 26, soften: 1000 },
      { wave: 'square', from: 698, to: 698, peak: 0.04, decay: 24, delay: 52, soften: 1000 },
    ],
  },
  // A corner of a page turned over between two fingers.
  'paper-rustle': {
    tap: [{ wave: 'noise', from: 2200, to: 5200, peak: 0.07, decay: 30 }],
    switch: [
      { wave: 'noise', from: 1700, to: 4200, peak: 0.064, decay: 46 },
      { wave: 'noise', from: 3000, to: 6200, peak: 0.064, decay: 48, delay: 38 },
    ],
  },
  // The line transformer of a monitor as it changes mode.
  'crt-chirp': {
    tap: [{ wave: 'triangle', from: 1500, to: 2700, peak: 0.04, decay: 20 }],
    switch: [
      { wave: 'sawtooth', from: 260, to: 1300, peak: 0.04, decay: 38, soften: 1400 },
      { wave: 'triangle', from: 2300, to: 3200, peak: 0.04, decay: 30, delay: 40 },
    ],
  },
};

/** Seconds a voice takes to reach its peak, so that no waveform starts with a pop of its own. */
const ATTACK = 0.001;
/** As near to zero as an exponential curve can come. */
const SILENCE = 0.0001;
/** A device slower to wake than this, in milliseconds, would answer a press that is long past. */
const STALE_AFTER = 300;
/** Milliseconds without a sound before the audio device is let go. */
const REST_AFTER = 20_000;

let enabled = false;
let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let restTimer = 0;
let lastPlayed = -Infinity;

/** A tenth of a second of white noise, made once. */
function whiteNoise(): AudioBuffer {
  if (!noise) {
    noise = new AudioBuffer({ length: 4800, sampleRate: 48_000 });
    noise.getChannelData(0).forEach((_, index, samples) => {
      samples[index] = Math.random() * 2 - 1;
    });
  }
  return noise;
}

/** Lines up one cue on an audio clock. Every node frees itself once its voice has ended. */
export function scheduleCue(audio: BaseAudioContext, profile: SoundProfile, cue: Cue): void {
  for (const { wave, from, to, peak, decay, delay = 0, soften = 12_000 } of RECIPES[profile][cue]) {
    const start = audio.currentTime + delay / 1000;
    const end = start + decay / 1000;
    const filter = audio.createBiquadFilter();
    const level = audio.createGain();

    let source: AudioScheduledSourceNode;
    let pitch: AudioParam;
    if (wave === 'noise') {
      source = new AudioBufferSourceNode(audio, { buffer: whiteNoise() });
      filter.type = 'bandpass';
      filter.Q.value = 0.5;
      pitch = filter.frequency;
    } else {
      const oscillator = new OscillatorNode(audio, { type: wave });
      source = oscillator;
      filter.type = 'lowpass';
      filter.frequency.value = soften;
      pitch = oscillator.frequency;
    }

    pitch.setValueAtTime(from, start);
    pitch.exponentialRampToValueAtTime(to, end);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(peak, start + ATTACK);
    level.gain.exponentialRampToValueAtTime(SILENCE, end);

    source.connect(filter).connect(level).connect(audio.destination);
    source.start(start);
    source.stop(end);
  }
}

function rest(): void {
  if (context?.state === 'running') context.suspend().catch(() => undefined);
}

/** Follows the visitor's setting. Turning sound off also lets go of the audio device. */
export function enableSound(on: boolean): void {
  enabled = on;
  if (!on) rest();
}

/**
 * Plays a cue if sound is on, and stays silent in every case where it cannot. Reduced motion shortens
 * a theme's signature to its tap.
 */
export function playSound(profile: SoundProfile, cue: Cue): void {
  // Browsers allow sound only after a gesture, and log a warning about a context opened before one.
  if (!enabled || navigator.userActivation?.hasBeenActive === false) return;
  const asked = performance.now();
  const played = prefersReducedMotion() ? 'tap' : cue;
  lastPlayed = asked;

  try {
    context ??= new AudioContext({ latencyHint: 'interactive' });
    const audio = context;
    window.clearTimeout(restTimer);
    restTimer = window.setTimeout(rest, REST_AFTER);

    if (audio.state === 'running') {
      scheduleCue(audio, profile, played);
      return;
    }
    audio
      .resume()
      .then(() => {
        if (enabled && performance.now() - asked < STALE_AFTER) scheduleCue(audio, profile, played);
      })
      .catch(() => undefined);
  } catch {
    // No audio device, or a browser without Web Audio. The interface works the same in silence.
  }
}

/** Whether something has sounded since an event began, so that one gesture never makes two sounds. */
export const hasSoundedSince = (event: Event): boolean => lastPlayed >= event.timeStamp;
