import { memo } from 'react';
import type { SceneLight, ThemeDefinition } from '../../themes/types';
import { ARTIFACTS } from './artifacts';

/** Everything a theme puts on stage: its lights and its sculpture. Pausing the stage must not redraw it. */
export const Exhibit = memo(function Exhibit({ theme }: { theme: ThemeDefinition }) {
  const Artifact = ARTIFACTS[theme.id];
  return (
    <>
      <LightRig lights={theme.scene.lights} />
      <Artifact tokens={theme.tokens} />
    </>
  );
});

function LightRig({ lights }: { lights: readonly SceneLight[] }) {
  return lights.map((light, index) => {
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
}
