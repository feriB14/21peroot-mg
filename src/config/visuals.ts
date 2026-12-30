export const VISUALS = ['dawn', 'village', 'clock', 'gears', 'city', 'network', 'screens', 'charts', 'morph', 'crowd', 'paths', 'sprout'] as const;
export type VisualName = (typeof VISUALS)[number];
