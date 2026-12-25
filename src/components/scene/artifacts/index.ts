import type { ComponentType } from 'react';
import type { ThemeId } from '../../../themes/types';
import type { ArtifactProps } from '../stage';
import { ClayArtifact } from './ClayArtifact';
import { IndustrialCyberArtifact } from './IndustrialCyberArtifact';
import { LiquidGlassArtifact } from './LiquidGlassArtifact';
import { NeobrutalArtifact } from './NeobrutalArtifact';
import { PaperOrigamiArtifact } from './PaperOrigamiArtifact';
import { PixelVoxelArtifact } from './PixelVoxelArtifact';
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
};
