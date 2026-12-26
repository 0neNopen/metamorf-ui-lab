import { useFrame } from '@react-three/fiber';
import { createContext, useContext, useRef, type ReactNode, type RefObject } from 'react';
import { MathUtils, type Group } from 'three';
import type { SpatialSignals } from '../../context/SpatialStageContext';
import type { ScrollBridge } from '../../hooks/useLenisScroll';
import type { Scene3DConfig, ThemeId, ThemeTokens, Vec3 } from '../../themes/types';

/** Everything the render loop reads. Fast-moving values arrive as refs, so no frame re-renders React. */
export interface StageSignals {
  config: Scene3DConfig;
  spatial: SpatialSignals;
  expanded: boolean;
  /** Damped once per frame for the camera and every part of both exhibits. */
  explosion: RefObject<number>;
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

interface PartProps {
  offset: Vec3;
  rotate?: Vec3;
  children: ReactNode;
}

/** Additive local transform. The child remains free to animate in its original coordinates. */
export function ExplodePart({ offset, rotate, children }: PartProps) {
  const part = useRef<Group>(null);
  const { explosion } = useStage();
  const previous = useRef(0);
  useFrame(() => {
    const group = part.current;
    const e = explosion.current;
    if (!group || previous.current === e) return;
    previous.current = e;
    group.position.set(offset[0] * e, offset[1] * e, offset[2] * e);
    if (rotate) group.rotation.set(rotate[0] * e, rotate[1] * e, rotate[2] * e);
  });
  return <group ref={part}>{children}</group>;
}

const RESPONSE = {
  claymorphism: 'spring', neumorphism: 'spring', 'material-three': 'spring',
  neobrutalism: 'step', 'pixel-retro': 'step', bauhaus: 'step', 'flat-editorial': 'step',
  skeuomorphism: 'detent', 'industrial-cyber': 'detent', blueprint: 'detent', 'art-deco': 'detent', swiss: 'detent',
  'paper-craft': 'flutter', risograph: 'flutter',
  'liquid-glass': 'surge', 'retro-terminal': 'surge',
} as const satisfies Record<ThemeId, string>;

export interface Impulse {
  energy: number;
  stepAngle: number;
}

/** Each half of a cutaway has its own impulse and material response. */
export const Interaction = createContext<{ id: ThemeId; clickImpulseRef: RefObject<Impulse> } | null>(null);

export function strike(id: ThemeId, impulse: Impulse) {
  impulse.energy = 1;
  if (RESPONSE[id] === 'step') impulse.stepAngle = (impulse.stepAngle + Math.PI / 4) % (2 * Math.PI);
}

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
  const { config, scroll, pointerRef, readoutRef, speed, still, expanded, spatial } = useStage();
  const interaction = useContext(Interaction);
  const groupRef = useRef<Group>(null);
  const pose = useRef({
    phase: 0,
    yaw: config.pose.y + config.entrance.turn,
    pitch: config.pose.x,
    lean: 0,
    scale: config.entrance.scale,
    pulse: 0,
  });

  useFrame((_state, frameDelta) => {
    const group = groupRef.current;
    if (!group) return;

    const delta = Math.min(frameDelta, MAX_DELTA);
    const { idle, angleStep, entrance, parallax } = config;
    const now = pose.current;
    if (!still && !expanded) now.phase += idle.speed * speed * delta;

    const drift = idle.mode === 'spin' ? now.phase : Math.sin(now.phase) * idle.amplitude;
    const yaw =
      config.pose.y +
      drift +
      (expanded ? 0 : pointerRef.current.x * parallax + scroll.scrollViewportsRef.current * config.scrollTurn);
    const pitch = config.pose.x + (expanded ? 0 : pointerRef.current.y * parallax * 0.5);
    const lean = expanded ? 0 : MathUtils.clamp(scroll.scrollVelocityRef.current * -0.004, -0.16, 0.16);

    now.yaw = approach(now.yaw, yaw, entrance.damping, delta);
    now.pitch = approach(now.pitch, pitch, entrance.damping, delta);
    now.lean = approach(now.lean, lean, 5, delta);
    now.scale = approach(now.scale, 1, entrance.damping, delta);

    const snap = (angle: number) => (angleStep > 0 ? Math.round(angle / angleStep) * angleStep : angle);
    group.rotation.set(still ? config.pose.x : snap(now.pitch), still ? config.pose.y : snap(now.yaw), still ? 0 : snap(now.lean));
    const pulse = spatial.synthPulseRef.current;
    now.pulse = still || !speed ? 0 : approach(now.pulse, pulse.energy * 0.032 + pulse.hit * 0.075, 23, delta);
    group.scale.setScalar(still ? 1 : now.scale * (1 + now.pulse));
    group.rotation.z += now.pulse * 0.55;

    if (interaction && !still) {
      const { id, clickImpulseRef } = interaction;
      const impulse = clickImpulseRef.current;
      const e = impulse.energy;
      const age = e > 0 ? -Math.log(e) : 0;
      impulse.energy = e < 0.003 ? 0 : e * Math.exp(-5 * delta);
      switch (RESPONSE[id]) {
        case 'spring': {
          const stretch = 1 - 0.32 * e * Math.cos(age * 4.5);
          group.scale.y *= stretch;
          group.scale.x /= Math.sqrt(stretch);
          group.scale.z /= Math.sqrt(stretch);
          break;
        }
        case 'step':
          group.rotation.y += impulse.stepAngle;
          group.scale.multiplyScalar(1 + Math.round(e * 3) * 0.025);
          break;
        case 'detent':
          group.rotation.y += 0.29 * e * Math.cos(age * 5);
          break;
        case 'flutter':
          group.rotation.z += 0.22 * e * Math.cos(age * 6);
          group.rotation.x += 0.28 * e * Math.sin(age * 4);
          break;
        case 'surge':
          group.rotation.y += 2.7 * e * Math.sin(age * 1.6);
          group.scale.multiplyScalar(1 + 0.09 * e);
      }
    }

    if (readoutRef.current) {
      const text = `Yaw ${degrees(group.rotation.y)}°`;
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
  const { explosion } = useStage();
  const floor = useRef<Group>(null);
  useFrame(() => {
    if (floor.current) floor.current.position.y = y - explosion.current * 1.35;
  });
  return (
    <group ref={floor} position-y={y}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <shadowMaterial opacity={opacity} />
      </mesh>
    </group>
  );
}
