import { ExtrudeGeometry, Path, Shape, type BufferGeometry } from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

/** Edges sharper than this stay hard. Shallower ones are shaded as one curved surface. */
const CREASE = Math.PI / 5;

/**
 * Points along a circular arc, both ends included. Shapes are built from points and not from arcs,
 * because three.js would otherwise choose the number of segments for all of them at once.
 */
function arc(x: number, y: number, radius: number, from: number, to: number, segments: number): [number, number][] {
  return Array.from({ length: segments + 1 }, (_, index) => {
    const angle = from + ((to - from) * index) / segments;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  });
}

function trace<T extends Path>(path: T, points: readonly (readonly [number, number])[]): T {
  points.forEach(([x, y], index) => (index === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
  path.closePath();
  return path;
}

/** Centred on the origin. A radius of half the shorter side gives a pill. */
export function roundedRect(width: number, height: number, radius: number, segments: number): Shape {
  const x = width / 2 - radius;
  const y = height / 2 - radius;
  const quarter = Math.PI / 2;
  return trace(new Shape(), [
    ...arc(x, y, radius, 0, quarter, segments),
    ...arc(-x, y, radius, quarter, quarter * 2, segments),
    ...arc(-x, -y, radius, quarter * 2, quarter * 3, segments),
    ...arc(x, -y, radius, quarter * 3, quarter * 4, segments),
  ]);
}

export function circle(radius: number, segments: number): Path {
  return trace(new Path(), arc(0, 0, radius, 0, Math.PI * 2, segments).slice(0, -1));
}

interface SlabOptions {
  /** Total thickness, bevels included. */
  depth: number;
  bevel: number;
  bevelSegments: number;
}

/** Extrudes an outline towards +z with softened edges. The front face lies on z = 0. */
export function slab(outline: Shape, { depth, bevel, bevelSegments }: SlabOptions): BufferGeometry {
  const geometry = new ExtrudeGeometry(outline, {
    depth: depth - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments,
  });
  geometry.translate(0, 0, bevel - depth);
  return toCreasedNormals(geometry, CREASE);
}
