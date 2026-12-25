import { useFrame } from '@react-three/fiber';
import { createContext, useContext, useRef, type ReactNode, type RefObject } from 'react';
import { MathUtils, type Group } from 'three';
import type { ScrollBridge } from '../../hooks/useLenisScroll';
import type { Scene3DConfig, ThemeTokens } from '../../themes/types';

/** Everything the render loop reads. Fast-moving values arrive as refs, so no frame re-renders React. */
export interface StageSignals {
  config: Scene3DConfig;
  scroll: ScrollBridge;
  /** Pointer position from -1 to 1 on both axes, measured across the viewport. */
  pointerRef: RefObject<{ x: number; y: number }>;
  readoutRef: RefObject<HTMLElement | null>;
  /** Multiplier on everything that moves by itself. */
  speed: number;
  /** Reduced motion: hold the resting pose and only draw on demand. */
  still: boolean;
}

/** What every sculpture receives. */
export interface ArtifactProps {
  tokens: ThemeTokens;
}

const StageContext = createContext<StageSignals | null>(null);

export const StageProvider = StageContext.Provider;

export function useStage(): StageSignals {
  const signals = useContext(StageContext);
  if (!signals) throw new Error('useStage must be used inside the stage canvas');
  return signals;
}

/** Longest step the simulation takes, so returning to a hidden tab does not fling the sculpture. */
export const MAX_DELTA = 0.05;

/** Exponential approach that behaves the same at any frame rate. */
export const approach = (current: number, target: number, rate: number, delta: number) =>
  MathUtils.lerp(current, target, 1 - Math.exp(-rate * delta));

/**
 * Runs `move` on every frame in which the parts of a sculpture may move. Its `time` is added up frame by
 * frame instead of read off the clock, so a change of speed never makes a part jump, and none moves at 0.
 */
export function useMovingParts(move: (time: number, delta: number) => void): void {
  const { speed, still } = useStage();
  const timeRef = useRef(0);

  useFrame((_state, frameDelta) => {
    if (still || speed === 0) return;
    const delta = Math.min(frameDelta, MAX_DELTA) * speed;
    timeRef.current += delta;
    move(timeRef.current, delta);
  });
}

const degrees = (radians: number) => {
  const turn = Math.round(MathUtils.radToDeg(radians)) % 360;
  return String(turn < 0 ? turn + 360 : turn).padStart(3, '0');
};

/**
 * Turns its children by idle motion, pointer and scroll. A sculpture puts its moving parts in here
 * and leaves floors, rods and dials outside, where they hold still.
 */
export function Pivot({ children }: { children: ReactNode }) {
  const { config, scroll, pointerRef, readoutRef, speed, still } = useStage();
  const groupRef = useRef<Group>(null);
  const pose = useRef({
    phase: 0,
    yaw: config.pose.y + config.entrance.turn,
    pitch: config.pose.x,
    lean: 0,
    scale: config.entrance.scale,
  });

  useFrame((_state, frameDelta) => {
    const group = groupRef.current;
    if (!group) return;

    if (still) {
      group.rotation.set(config.pose.x, config.pose.y, 0);
      return;
    }

    const delta = Math.min(frameDelta, MAX_DELTA);
    const { idle, angleStep, entrance, parallax } = config;
    const now = pose.current;
    now.phase += idle.speed * speed * delta;

    const drift = idle.mode === 'spin' ? now.phase : Math.sin(now.phase) * idle.amplitude;
    const yaw =
      config.pose.y +
      drift +
      pointerRef.current.x * parallax +
      scroll.scrollViewportsRef.current * config.scrollTurn;
    const pitch = config.pose.x + pointerRef.current.y * parallax * 0.5;
    const lean = MathUtils.clamp(scroll.scrollVelocityRef.current * -0.004, -0.16, 0.16);

    now.yaw = approach(now.yaw, yaw, entrance.damping, delta);
    now.pitch = approach(now.pitch, pitch, entrance.damping, delta);
    now.lean = approach(now.lean, lean, 5, delta);
    now.scale = approach(now.scale, 1, entrance.damping, delta);

    const snap = (angle: number) => (angleStep > 0 ? Math.round(angle / angleStep) * angleStep : angle);
    group.rotation.set(snap(now.pitch), snap(now.yaw), snap(now.lean));
    group.scale.setScalar(now.scale);

    if (readoutRef.current) {
      const text = `Yaw ${degrees(snap(now.yaw))}°`;
      if (readoutRef.current.textContent !== text) readoutRef.current.textContent = text;
    }
  });

  return (
    <group ref={groupRef} rotation={[config.pose.x, config.pose.y, 0]}>
      {children}
    </group>
  );
}

/** An invisible floor that only shows the shadows falling on it. */
export function ShadowFloor({ y, opacity }: { y: number; opacity: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
      <planeGeometry args={[24, 24]} />
      <shadowMaterial opacity={opacity} />
    </mesh>
  );
}
