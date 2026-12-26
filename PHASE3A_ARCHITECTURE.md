# Phase 3A Technical Architecture — Spatial 3D Revolution

## 1. Architectural Invariants (Must Not Be Violated)

1. **ONE Persistent WebGL `<Canvas>`:** Never mount a second `<Canvas>` for Full-Screen Mode or 3D Split Compare. The single `<Canvas>` in `HeroStage` / `SpatialStage` stays mounted and transitions cleanly between inline Poster-Depth Hero framing and `fixed inset-0` Full-Screen Museum Mode.
2. **Zero React Re-Renders Inside `useFrame` or Audio/Drag Loops:**
   - `explodeRef` (`0..1`), `lightAzimuthRef` (`0..360`), `splitXRef` (`-2.5..2.5`), `synthPulseRef` (`{ energy: number; hit: number }`), and `clickImpulseRef` (`{ energy: number; stepAngle: number }`) are **mutable refs** mutated directly by controls/widgets and read smoothly inside `useFrame`.
3. **Strict Anti-AI-Slop & Clean Teardown:**
   - Zero CSS gradients, zero neon bloom/glows, zero leaked `THREE.Material` instances when toggling Render Modes (`Wireframe` / `Clay` / `Normals`) or switching themes.

---

## 2. Proposed Module Additions & Extensions

```text
src/
├── context/
│   └── SpatialStageContext.tsx       # Shared state & mutable refs:
│                                     #   isExpanded, setExpanded, hudHidden,
│                                     #   renderMode ('material'|'wireframe'|'clay'|'normals'),
│                                     #   compareThemeId (ThemeId | null),
│                                     #   explodeRef, lightAzimuthRef, splitRatioRef,
│                                     #   synthPulseRef, clickImpulseRef, resetCameraNonce
├── components/
│   ├── scene/
│   │   ├── stage.tsx                 # Extend StageSignals + add <ExplodePart offset={[x,y,z]} rotate={[rx,ry,rz]}>
│   │   │                             #   + material click impulse handling inside <Pivot>
│   │   ├── Exhibit.tsx               # Add LightRig azimuth orbit (via ref in useFrame) +
│   │   │                             #   RenderModeOverride traversal + optional ClippingPlane wrapper
│   │   ├── MetamorphicScene.tsx      # Enable gl.localClippingEnabled, integrate OrbitControls when expanded,
│   │   │                             #   render single Exhibit OR dual clipped Exhibits when compareThemeId != null
│   │   ├── MuseumHud.tsx             # Floating Full-Screen Museum Inspector HUD:
│   │   │                             #   Orbit reset, Explode slider, Render mode, Light azimuth,
│   │   │                             #   Compare 3D toggle + ThemeSelect + Split slider, Hide HUD [H], Close [Esc]
│   │   └── artifacts/                # Wrap sub-assemblies of all 16 sculptures in <ExplodePart> so
│   │       └── *.tsx                 #   0% -> 100% disassembly looks genuinely architectural on every theme!
│   ├── sections/
│   │   └── HeroStage.tsx             # Upgraded to Poster-Depth Full-Bleed Hero (z-0 giant wordmark, z-10 3D, z-20 UI)
│   └── widgets/
│       └── AudioSynthWidget.tsx      # Write live meter/step pulse into synthPulseRef while playing
```

---

## 3. Core Engineering Patterns

### 3.1 `<ExplodePart>` Primitive (`src/components/scene/stage.tsx`)
Provide a lightweight, composable group component that every one of the 16 artifacts uses around its distinct geometric sub-parts:
```tsx
interface ExplodePartProps {
  /** World-space local displacement at explode === 1 (in Three.js scene units). */
  offset: [number, number, number];
  /** Optional subtle rotation offset (radians) at explode === 1. */
  rotate?: [number, number, number];
  children: ReactNode;
}
```
- Inside `useFrame`, `<ExplodePart>` smoothly interpolates (`approach`) its `<group>` position from `[0, 0, 0]` toward `[offset[0] * e, offset[1] * e, offset[2] * e]` (where `e = explodeRef.current`), jumping instantly if `still` (reduced motion) is true.
- Because `<ExplodePart>` is relative to its parent, each artifact's resting `0%` pose remains **100% identical** to Phase 2.5!

### 3.2 Safe Render Mode Overrides (`Material` | `Wireframe` | `Clay` | `Normals`)
- Create three shared singleton/memoized `THREE.Material` instances cleanly disposed on unmount:
  - `clayMaterial`: `new MeshStandardMaterial({ color: '#EAE5DC', roughness: 0.86, metalness: 0.04 })`
  - `normalsMaterial`: `new MeshNormalMaterial({ flatShading: false })`
  - `wireframeMaterial`: `new MeshBasicMaterial({ color: tokens.textPrimary, wireframe: true })`
- Inside a dedicated `<RenderModeWrapper>` wrapping the sculpture `<group>`, store each child `Mesh`'s original `material` in a `WeakMap<Mesh, Material | Material[]>`, swap cleanly when `renderMode !== 'material'`, and restore the exact original material whenever `renderMode === 'material'` or on cleanup!
- Important: Skip helper/invisible shadow-catcher meshes (e.g. `ShadowFloor`, `RefractedWall`, or `material instanceof ShadowMaterial`) so floor planes don't turn into giant clay/wireframe squares!

### 3.3 3D Split-Shader Cutaway (`Compare 3D` via `THREE.Plane`)
- Set `onCreated={({ gl }) => { gl.localClippingEnabled = true; ... }}` on `<Canvas>`.
- Maintain two persistent `THREE.Plane` instances via `useMemo`:
  - `leftPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)` (keeps `x <= cutX`)
  - `rightPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)` (keeps `x >= cutX`)
- Update `leftPlane.constant = cutX` and `rightPlane.constant = -cutX` inside `useFrame` from `splitRatioRef.current` (mapped across sculpture width, e.g. `-2.2..2.2`).
- Apply `material.clippingPlanes = [plane]` cleanly on each side's traversed meshes (restoring `clippingPlanes = null` when exiting Compare mode!) so Theme A appears cleanly on the left and Theme B on the right with zero WebGL context duplication!
- **Note on `LiquidGlassArtifact` transmission:** Because Three.js `transmission` passes interact specially with clipping planes on some GPUs, verify `LiquidGlassArtifact` cleanly clips in Compare mode (if `transmission` ignores local clipping on a GPU, temporarily force `transmission = 0, opacity = 0.62, transparent = true` *only while sliced inside Compare 3D*, keeping full physical transmission in normal & single full-screen mode!).

### 3.4 Full-Screen Layout Transition & `OrbitControls`
- Keep `<div className={expanded ? 'stage-fullscreen' : 'hero-stage'}>` wrapping the **exact same React subtree** (same key, same parent position in the tree!) so React never unmounts `<Canvas>` when toggling `expanded`!
- In `MetamorphicScene.tsx`:
  - When `expanded === false`: `CameraRig` controls camera from scroll/responsive framing (existing Phase 2 behavior).
  - When `expanded === true`: render `<OrbitControls makeDefault enableDamping dampingFactor={0.07} minDistance={2.8} maxDistance={11} enablePan={false} />` and yield camera position to `OrbitControls` (resetting camera smoothly when `resetCameraNonce` increments or when exiting back to inline Hero mode!).
- Also keep `active={inView || expanded}` on `<MetamorphicScene>` so the canvas ALWAYS renders at 60fps in Full-Screen Mode even if the user pressed `F` while scrolled down at `#lab` or `#inspector`!

### 3.5 Poster-Depth Hero Layering Without Contrast Failure
- In `HeroStage.tsx`:
  - Wrap `#hero` as `position: relative; overflow-x: clip; min-height: calc(100svh - 4rem);`.
  - Render `.hero-wordmark` (`aria-hidden="true"`) behind the 3D canvas (`z-0`), styled with clean solid theme typography at controlled opacity (`0.14–0.22` on busy themes, crisp high-scale architectural presence without cluttering UI contrast!).
  - Place `<Stage />` at `z-10` with generous full-bleed stage geometry (`pointer-events: auto` on canvas for click physics).
  - Place crisp foreground studio overlay bars (`.hero-top`, `.hero-bottom`) at `z-20` with `pointer-events-none` on the container and `pointer-events-auto` on buttons/spec cards so clicking empty space around the sculpture STILL reaches the 3D canvas!
  - On `liquid-glass`, foreground info cards use frosted glass lenses; on `neobrutalism`, bold solid cards; on `swiss`/`flat`/`terminal`/`blueprint`, crisp architectural framing ensuring `>= 4.5:1` contrast everywhere.
