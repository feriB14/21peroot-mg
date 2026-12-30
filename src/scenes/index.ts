import type React from 'react';
import type { VisualName } from '../config/visuals';
import { Dawn, Sprout, Village } from './nature';
import { City, Clock, Gears, Paths } from './machine';
import { Charts, Crowd, Morph, Network, Screens } from './digital';
import type { VisualProps } from './types';

export const VISUAL_COMPONENTS: Record<VisualName, React.FC<VisualProps>> = {
  dawn: Dawn, village: Village, clock: Clock, gears: Gears, city: City, network: Network,
  screens: Screens, charts: Charts, morph: Morph, crowd: Crowd, paths: Paths, sprout: Sprout,
};

// Setiap file src/custom/<nama>.tsx (export default) otomatis menjadi visual "custom:<nama>".
declare const require: { context(dir: string, deep: boolean, match: RegExp): { keys(): string[]; (key: string): { default: React.FC<VisualProps> } } };

export function getVisual(name: string): React.FC<VisualProps> {
  if (!name.startsWith('custom:')) return VISUAL_COMPONENTS[name as VisualName];
  const custom = require.context('../custom', false, /\.tsx$/);
  return custom(`./${name.slice(7)}.tsx`).default;
}
