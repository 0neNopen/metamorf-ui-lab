export type Point = [x: number, y: number, z: number];

interface DialOptions {
  radius: number;
  divisions: number;
  tick: number;
  /** Every nth tick is drawn at `majorTick` length. */
  majorEvery: number;
  majorTick: number;
}

/** A flat graduated ring in the xz plane, as pairs of points for a segmented line. */
export function dialSegments({ radius, divisions, tick, majorEvery, majorTick }: DialOptions): Point[] {
  const at = (index: number, reach: number): Point => {
    const angle = (index / divisions) * Math.PI * 2;
    return [Math.cos(angle) * reach, 0, Math.sin(angle) * reach];
  };
  return Array.from({ length: divisions }, (_, index) => [
    at(index, radius),
    at(index + 1, radius),
    at(index, radius),
    at(index, radius + (index % majorEvery === 0 ? majorTick : tick)),
  ]).flat();
}
