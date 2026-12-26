import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  BackSide, BufferGeometry, CapsuleGeometry, CylinderGeometry, DoubleSide, Mesh, MeshBasicMaterial,
  MeshNormalMaterial, MeshStandardMaterial, Raycaster, ShadowMaterial, SphereGeometry, TorusGeometry,
  Vector2, Vector3, type Color, type Group, type Material, type Plane,
} from 'three';
import type { RenderMode } from '../../context/SpatialStageContext';
import { playSound } from '../../lib/sound';
import type { ThemeDefinition } from '../../themes/types';
import { Interaction, strike, useStage } from './stage';

export interface InspectionProps {
  theme: ThemeDefinition;
  mode?: RenderMode;
  plane?: Plane;
  partner?: boolean;
  rehearsal?: boolean;
}

/** Retessellate dense parametric curves for inspection. At phone scale their full
 * triangle density would draw more than one ink stroke per pixel. */
function wireSurface(geometry: BufferGeometry) {
  if (geometry instanceof SphereGeometry) return new SphereGeometry(geometry.parameters.radius, 18, 12);
  if (geometry instanceof CapsuleGeometry) {
    const { radius, height } = geometry.parameters;
    return new CapsuleGeometry(radius, height, 5, 14);
  }
  if (geometry instanceof TorusGeometry) {
    const { radius, tube } = geometry.parameters;
    return new TorusGeometry(radius, tube, 10, 26);
  }
  if (geometry instanceof CylinderGeometry && geometry.parameters.radialSegments > 24) {
    const { radiusTop, radiusBottom, height } = geometry.parameters;
    return new CylinderGeometry(radiusTop, radiusBottom, height, 24);
  }
  return null;
}

function inspectionMaterials(ink: string) {
  const modes = {
    wireframe: new MeshBasicMaterial({ color: ink, wireframe: true }),
    clay: new MeshStandardMaterial({
      color: '#EAE5DC', roughness: 0.86, metalness: 0.04, side: DoubleSide,
    }),
    normals: new MeshNormalMaterial({ side: DoubleSide }),
  };
  // Diagnostic ink and clay must also be uniform on the instanced studs and voxels.
  for (const material of [modes.wireframe, modes.clay]) {
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>', '\n#ifdef USE_INSTANCING_COLOR\n vColor = vec3(1.0);\n#endif\n');
    };
  }
  return modes;
}

/** The flat planes and drafting inks have no lighting pass of their own. Give each face or
 * stroke a constant directional tone in the studio, calibrated to the original ink at 0°. */
function lightInk(material: Material, line: boolean, change: Vector3) {
  const original = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    original.call(material, shader, renderer);
    shader.uniforms.keyChange = { value: change };
    const axis = line ? 'instanceStart + instanceEnd' : 'normal';
    shader.vertexShader = shader.vertexShader.replace('void main() {', `
      uniform vec3 keyChange;
      varying float inkLevel;
      void main() {
        vec3 axis = mat3(modelMatrix) * (${axis});
        inkLevel = 1.0 + dot(keyChange, axis / max(length(axis), 0.001));
    `);
    const output = line ? 'gl_FragColor = diffuseColor;' : '#include <opaque_fragment>';
    const color = line ? 'diffuseColor.rgb' : 'outgoingLight';
    shader.fragmentShader = 'varying float inkLevel;\n' + shader.fragmentShader.replace(
      output, `${color} *= inkLevel;\n${output}`,
    );
  };
  material.needsUpdate = true;
  return () => {
    material.onBeforeCompile = original;
    material.needsUpdate = true;
  };
}

/** One set per exhibit. The two halves must never share a material's clipping uniform. */
export function Inspection({
  theme, mode = 'material', plane, partner, rehearsal, children,
}: InspectionProps & { children: ReactNode }) {
  const group = useRef<Group>(null);
  const targets = useRef<Mesh[]>([]);
  const clickImpulseRef = useRef({ energy: 0, stepAngle: 0 });
  const interaction = useMemo(() => ({ id: theme.id, clickImpulseRef }), [theme.id]);
  const ink = theme.tokens.textPrimary;
  const modes = useMemo(() => inspectionMaterials(ink), [ink]);
  const { spatial, still, expanded } = useStage();
  const inkStudy = expanded && !rehearsal && mode === 'material' &&
    (theme.id === 'flat-editorial' || theme.id === 'blueprint' || theme.id === 'retro-terminal');
  const keyChange = useMemo(() => new Vector3(), []);
  useFrame(() => {
    if (!inkStudy) return;
    const angle = spatial.lightAzimuthRef.current * Math.PI / 180;
    keyChange.set(0.4 * Math.sin(angle), 0, 0.4 * (Math.cos(angle) - 1));
  });
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => () => Object.values(modes).forEach((material) => material.dispose()), [modes]);

  useLayoutEffect(() => {
    const originals = new WeakMap<Mesh, Material | Material[]>();
    const undo: (() => void)[] = [];
    const clipped = new Set<Material>();
    const override = mode === 'material' ? null : modes[mode];
    const planes = plane ? [plane] : null;
    const clip = (material: Material) => {
      if (!planes || clipped.has(material)) return;
      const previous = material.clippingPlanes;
      material.clippingPlanes = planes;
      material.needsUpdate = true;
      clipped.add(material);
      undo.push(() => {
        material.clippingPlanes = previous;
        material.needsUpdate = true;
      });
    };

    group.current?.traverse((mesh) => {
      if (!(mesh instanceof Mesh) || mesh.userData.helper || mesh.parent?.userData.helper) return;
      const original = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const floor = original instanceof ShadowMaterial;
      const outline = original.side === BackSide || mesh.parent instanceof Mesh;
      // Drei's wide lines are extruded quads. Keep their line shader and only change the ink.
      const line = 'isLineMaterial' in original;
      if (inkStudy && (line || original instanceof MeshBasicMaterial)) {
        undo.push(lightInk(original, line, keyChange));
      }
      if (override && (outline || floor)) {
        const visible = mesh.visible;
        mesh.visible = false;
        undo.push(() => { mesh.visible = visible; });
        return;
      }
      if (!floor && !outline) targets.current.push(mesh);
      if (override && line) {
        const color = (original as Material & { color: Color }).color;
        const previous = color.clone();
        color.set(mode === 'clay' ? '#EAE5DC' : ink);
        undo.push(() => color.copy(previous));
      } else if (override) {
        if (mode === 'wireframe') {
          const originalGeometry = mesh.geometry;
          const custom: unknown = mesh.userData.wire;
          const cage = custom instanceof BufferGeometry ? custom : wireSurface(originalGeometry);
          if (cage) {
            mesh.geometry = cage;
            undo.push(() => {
              mesh.geometry = originalGeometry;
              if (cage !== custom) cage.dispose();
            });
          }
        }
        originals.set(mesh, mesh.material);
        mesh.material = override;
        undo.push(() => {
          const saved = originals.get(mesh);
          if (saved) mesh.material = saved;
        });
      }
      if (Array.isArray(mesh.material)) mesh.material.forEach(clip);
      else clip(mesh.material);
    });
    // A material assignment alone does not wake a demand-driven canvas.
    invalidate();
    return () => {
      targets.current = [];
      for (const restore of undo) restore();
    };
  }, [mode, modes, plane, ink, children, invalidate, inkStudy, keyChange]);

  useEffect(() => {
    if (rehearsal) return;
    const ray = new Raycaster();
    const point = new Vector2();
    let start: PointerEvent | null = null;
    const down = (event: PointerEvent) => {
      start = event.isPrimary && event.button === 0 ? event : null;
    };
    const cancel = () => { start = null; };
    // Check every move, including an orbit that returns to exactly its starting point.
    const move = (event: PointerEvent) => {
      if (start && Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) >= 5) cancel();
    };
    const up = (event: PointerEvent) => {
      move(event);
      if (!start || start.pointerId !== event.pointerId) return;
      cancel();
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      if (plane && (x >= spatial.splitRatioRef.current) !== Boolean(partner)) return;
      point.set(2 * x - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
      ray.setFromCamera(point, camera);
      if (!ray.intersectObjects(targets.current, false).length) return;
      if (!still) strike(theme.id, clickImpulseRef.current);
      playSound(theme.soundProfile, 'tap');
    };
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('pointerup', up);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('pointerup', up);
    };
  }, [canvas, camera, spatial, theme, plane, partner, still, rehearsal]);

  return (
    <Interaction value={interaction}>
      <group ref={group}>{children}</group>
    </Interaction>
  );
}
