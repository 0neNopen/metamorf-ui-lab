import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSpatialStage } from '../../context/SpatialStageContext';
import { useStudioSettings } from '../../context/StudioSettingsContext';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useTheme } from '../../context/ThemeContext';
import { sampleSpectrum, stepAt, STEPS_PER_BAR } from '../../data/compositions';
import { TRACKS, type StressProps } from '../../data/stress';
import { useElementInView } from '../../hooks/useElementInView';
import { formatClock } from '../../lib/format';
import { barCount, drawBars, readVisualizerTokens } from '../../lib/visualizer';
import { RangeSlider, type RangeDisplay } from '../controls/RangeSlider';
import { ThemeButton } from '../motion/ThemeButton';
import { ThemeCard } from '../motion/ThemeCard';

const MAX_BARS = 128;
const ICON = { size: 18, strokeWidth: 2.25, fill: 'currentColor', 'aria-hidden': true } as const;

interface Meter {
  target: Float32Array;
  level: Float32Array;
  peak: Float32Array;
}

const createMeter = (): Meter => ({
  target: new Float32Array(MAX_BARS),
  level: new Float32Array(MAX_BARS),
  peak: new Float32Array(MAX_BARS),
});

/** Bars jump up quickly and fall slowly. Returns true once everything has settled on its target. */
function advanceMeter({ target, level, peak }: Meter, count: number, delta: number): boolean {
  let resting = true;
  for (let index = 0; index < count; index += 1) {
    const rate = target[index] > level[index] ? 34 : 7;
    level[index] += (target[index] - level[index]) * (1 - Math.exp(-rate * delta));
    peak[index] = Math.max(level[index], peak[index] - delta * 0.55);
    if (Math.abs(target[index] - level[index]) > 0.004 || peak[index] - level[index] > 0.004) resting = false;
  }
  return resting;
}

export function AudioSynthWidget({ stressMode }: StressProps) {
  const tracks = TRACKS[stressMode];
  const { effectiveTheme } = useTheme();
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(stressMode === 'error-storm' ? 0 : 72);
  const { synthPulseRef } = useSpatialStage().signals;
  const { settings } = useStudioSettings();
  const reduced = usePrefersReducedMotion();
  const timelineRef = useRef<RangeDisplay>(null);
  const timeRef = useRef<HTMLTimeElement>(null);

  const clockRef = useRef(0);
  const [meter] = useState(createMeter);
  /** Restarts the draw loop, which stops by itself once a paused frame has settled. */
  const wakeRef = useRef(() => {});
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const matrixRef = useRef<HTMLDivElement>(null);
  // The margin starts drawing just before the canvas scrolls in, so it never arrives blank.
  const visible = useElementInView(canvasRef, '25%');
  const track = tracks[trackIndex];

  const seek = (seconds: number) => {
    clockRef.current = seconds;
    matrixRef.current?.style.setProperty('--step', String(stepAt(track, seconds)));
    wakeRef.current();
  };

  const selectTrack = (offset: number) => {
    setTrackIndex((index) => (index + offset + tracks.length) % tracks.length);
    seek(0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const tokens = readVisualizerTokens(canvas);
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = performance.now();
    let shownStep = -1;
    let shownTime = -1;
    const pulse = synthPulseRef.current;

    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.1);
      previous = now;

      if (playing) {
        clockRef.current += delta;
        if (clockRef.current >= track.duration) {
          clockRef.current = 0;
          setTrackIndex((index) => (index + 1) % tracks.length);
          return;
        }
      }

      const clock = clockRef.current;
      const count = barCount(tokens, width);
      sampleSpectrum(track, clock, meter.target, count);
      let peak = 0;
      for (let index = 0; index < count; index += 1) {
        meter.target[index] *= volume / 100;
        peak = Math.max(peak, meter.target[index]);
      }
      const shown = Math.floor(clock * 5) / 5;
      if (shown !== shownTime) {
        shownTime = shown;
        const time = formatClock(shown);
        timelineRef.current?.show(shown, `${time} of ${formatClock(track.duration)}`);
        if (timeRef.current) timeRef.current.textContent = time;
      }
      if (playing) {
        pulse.energy = peak;
        pulse.hit *= Math.exp(-12 * delta);
        const step = stepAt(track, clock);
        if (step !== shownStep) {
          shownStep = step;
          const strength = track.voices.reduce((sum, voice) =>
            sum + (voice.pattern[step] === 'x' ? voice.gain : 0), 0);
          pulse.hit = Math.min(1, strength / 2) * volume / 100;
          matrixRef.current?.style.setProperty('--step', String(step));
        }
      }

      const resting = advanceMeter(meter, count, delta);
      // A paused frame is drawn once wherever it is. Only a running display stops offscreen.
      if (visible || !playing) drawBars(context, width, height, meter.level, meter.peak, tokens, playing);
      if (playing || !resting) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      cancelAnimationFrame(frame);
      previous = performance.now();
      tick(previous);
    };
    wakeRef.current = wake;

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      // Sizing a canvas clears it. Drawing now rather than next frame avoids a blank flash.
      wake();
    });
    observer.observe(canvas);

    return () => {
      pulse.energy = pulse.hit = 0;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [track, tracks, playing, volume, visible, meter, effectiveTheme, synthPulseRef]);

  return (
    <ThemeCard index="A" title="Synth console"
      note={stressMode === 'error-storm' && volume === 0 ? 'Critical · No signal'
        : playing && !reduced && settings.rotation > 0 ? 'Syncing with 3D' : 'Visual only, no sound'}
      className="lg:col-span-7">
      {stressMode === 'error-storm' && volume === 0 && (
        <p className="stress-alert mb-4" role="alert">Volume is zero. Raise it to restore the meter and 3D pulse.</p>
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="text-lg leading-snug font-semibold" aria-live="polite">
          {track.title}
        </p>
        <p className="meta">
          {trackIndex + 1} of {tracks.length}, {track.bpm} BPM, {track.key}
        </p>
      </div>

      <div className="well mt-4 p-3 sm:p-4">
        <canvas ref={canvasRef} aria-hidden="true" className="block h-36 w-full sm:h-44" />
      </div>

      <div className="mt-5 grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-2">
        <div className="grid gap-1.5">
          {track.voices.map((voice) => (
            <span key={voice.name} className="meta h-2 leading-2">
              {voice.name}
            </span>
          ))}
        </div>
        <div ref={matrixRef} className="relative" role="img" aria-label={`Step pattern for ${track.title}`}>
          <div className="grid gap-1.5">
            {track.voices.map((voice) => (
              <div key={voice.name} className="grid grid-cols-16">
                {Array.from({ length: STEPS_PER_BAR }, (_, step) => (
                  <span key={step} className="step-cell mx-[1.5px]" data-hit={voice.pattern[step] === 'x'} />
                ))}
              </div>
            ))}
          </div>
          <span className="step-head" />
        </div>
      </div>

      <div className="mt-auto pt-5">
        <RangeSlider
          label="Timeline"
          min={0}
          max={track.duration}
          step={0.2}
          displayRef={timelineRef}
          value={0}
          valueText={`0:00 of ${formatClock(track.duration)}`}
          onChange={seek}
        />
        <div className="meta flex justify-between">
          <time ref={timeRef}>{formatClock(0)}</time>
          <time>{formatClock(track.duration)}</time>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="flex items-center gap-3">
            <ThemeButton variant="secondary" iconOnly aria-label="Previous preset" onClick={() => selectTrack(-1)}>
              <SkipBack {...ICON} />
            </ThemeButton>
            <ThemeButton
              variant="accent"
              iconOnly
              className="min-h-14! min-w-14!"
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause {...ICON} size={22} /> : <Play {...ICON} size={22} />}
            </ThemeButton>
            <ThemeButton variant="secondary" iconOnly aria-label="Next preset" onClick={() => selectTrack(1)}>
              <SkipForward {...ICON} />
            </ThemeButton>
          </div>
          <div className="flex min-w-48 flex-1 items-center gap-3">
            {volume === 0 ? (
              <VolumeX size={20} strokeWidth={2.25} aria-hidden="true" className="flex-none" />
            ) : (
              <Volume2 size={20} strokeWidth={2.25} aria-hidden="true" className="flex-none" />
            )}
            <RangeSlider
              label="Volume"
              min={0}
              max={100}
              step={1}
              value={volume}
              valueText={`${volume} percent`}
              onChange={setVolume}
            />
            <output className="meta w-7 text-end">{volume}</output>
          </div>
        </div>
      </div>
    </ThemeCard>
  );
}
