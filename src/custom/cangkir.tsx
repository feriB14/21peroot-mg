import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Layer } from '../camera/Camera';
import { draw, float, pop } from '../animations/presets';
import type { VisualProps } from '../scenes/types';

/** Contoh visual custom: dipakai dengan "visual": "custom:cangkir". */
const Cangkir: React.FC<VisualProps> = ({ accent, ink }) => {
  const f = useCurrentFrame();
  return (
    <Layer depth={1}>
      {[440, 540, 640].map((x, i) => <path key={x} d={`M ${x} 870 C ${x - 60} 800 ${x + 60} 750 ${x} 670`} pathLength={1} fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="14" strokeLinecap="round" transform={`translate(${float(f, 12, 80, i * 25)} 0)`} style={draw(f, 20 + i * 12, 60)} />)}
      <g transform={`translate(540 1100) scale(${Math.max(0, pop(f, 5))})`}>
        <path d="M -190 -170 H 190 V 10 C 190 230 -190 230 -190 10 Z" fill={accent} />
        <path d="M 188 -110 C 330 -120 330 80 170 80" fill="none" stroke={accent} strokeWidth="36" />
        <ellipse cy="-170" rx="190" ry="34" fill="#4a2c1d" />
        <ellipse cy="220" rx="270" ry="34" fill={ink} opacity="0.85" />
      </g>
    </Layer>
  );
};
export default Cangkir;
