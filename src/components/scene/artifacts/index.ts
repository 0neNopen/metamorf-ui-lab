import type { ComponentType } from 'react';
import type { ThemeId } from '../../../themes/types';
import type { ArtifactProps } from '../stage';
import { ArtDecoZigguratArtifact } from './ArtDecoZigguratArtifact';
import { BauhausTriadArtifact } from './BauhausTriadArtifact';
import { BlueprintTrussArtifact } from './BlueprintTrussArtifact';
import { ClayArtifact } from './ClayArtifact';
import { FlatPlanesArtifact } from './FlatPlanesArtifact';
import { IndustrialCyberArtifact } from './IndustrialCyberArtifact';
import { LiquidGlassArtifact } from './LiquidGlassArtifact';
import { MaterialStackArtifact } from './MaterialStackArtifact';
import { NeobrutalArtifact } from './NeobrutalArtifact';
import { NeumoReliefArtifact } from './NeumoReliefArtifact';
import { PaperOrigamiArtifact } from './PaperOrigamiArtifact';
import { PixelVoxelArtifact } from './PixelVoxelArtifact';
import { RisoDrumArtifact } from './RisoDrumArtifact';
import { SkeuoDialArtifact } from './SkeuoDialArtifact';
import { SwissArtifact } from './SwissArtifact';
import { TerminalWireframeArtifact } from './TerminalWireframeArtifact';

/** One sculpture per theme. A theme added to the registry without one fails type checking here. */
export const ARTIFACTS: Record<ThemeId, ComponentType<ArtifactProps>> = {
  swiss: SwissArtifact,
  neobrutalism: NeobrutalArtifact,
  'liquid-glass': LiquidGlassArtifact,
  claymorphism: ClayArtifact,
  'industrial-cyber': IndustrialCyberArtifact,
  'pixel-retro': PixelVoxelArtifact,
  'paper-craft': PaperOrigamiArtifact,
  'retro-terminal': TerminalWireframeArtifact,
  skeuomorphism: SkeuoDialArtifact,
  neumorphism: NeumoReliefArtifact,
  'flat-editorial': FlatPlanesArtifact,
  'material-three': MaterialStackArtifact,
  bauhaus: BauhausTriadArtifact,
  blueprint: BlueprintTrussArtifact,
  risograph: RisoDrumArtifact,
  'art-deco': ArtDecoZigguratArtifact,
};
