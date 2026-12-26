import { useFrame } from '@react-three/fiber';
import { memo, useMemo, useRef } from 'react';
import { MathUtils, type Group } from 'three';
import type { SceneLight } from '../../themes/types';
import { ARTIFACTS } from './artifacts';
import { Inspection, type InspectionProps } from './Inspection';
import { useStage } from './stage';

const CLAY_STUDIO: readonly SceneLight[] = [
  { kind: 'ambient', color: '#FFFFFF', intensity: 1.05 },
  { kind: 'directional', color: '#FFFFFF', intensity: 2.3, position: [-4, 5, 5], castShadow: true },
];

/** Everything a theme puts on stage: its lights and its sculpture. Pausing the stage must not redraw it. */
export const Exhibit = memo(function Exhibit(props: InspectionProps) {
  const { theme, mode } = props;
  const Artifact = ARTIFACTS[theme.id];
  const sculpture = useMemo(() => <Artifact tokens={theme.tokens} />, [Artifact, theme.tokens]);
  return (
    <>
      <LightRig lights={mode === 'clay' ? CLAY_STUDIO : theme.scene.lights} />
      <Inspection {...props}>{sculpture}</Inspection>
    </>
  );
});

function LightRig({ lights }: { lights: readonly SceneLight[] }) {
  const rig = useRef<Group>(null);
  const { spatial } = useStage();
  useFrame(({ scene }) => {
    const turn = MathUtils.degToRad(spatial.lightAzimuthRef.current);
    if (rig.current) rig.current.rotation.y = turn;
    // A clay study uses the same matte light even in the glass and metal reflection studios.
    scene.environmentIntensity = lights === CLAY_STUDIO ? 0 : 1;
    scene.environmentRotation.y = turn;
  });
  const lamps = lights.map((light, index) => {
    switch (light.kind) {
      case 'ambient':
        return <ambientLight key={index} color={light.color} intensity={light.intensity} />;
      case 'hemisphere':
        return <hemisphereLight key={index} args={[light.color, light.groundColor, light.intensity]} />;
      case 'directional':
        return (
          <directionalLight
            key={index}
            color={light.color}
            intensity={light.intensity}
            position={light.position}
            castShadow={light.castShadow}
            shadow-mapSize={[1024, 1024]}
            shadow-radius={3}
            shadow-normalBias={0.03}
            shadow-camera-left={-3.2}
            shadow-camera-right={3.2}
            shadow-camera-top={3.2}
            shadow-camera-bottom={-3.2}
            shadow-camera-near={1}
            shadow-camera-far={16}
          />
        );
    }
  });
  return <group ref={rig}>{lamps}</group>;
}
