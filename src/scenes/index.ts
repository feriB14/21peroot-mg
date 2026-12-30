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
