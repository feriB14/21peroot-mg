import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { Layer } from '../camera/Camera';
import { draw, float, pop } from '../animations/presets';
import type { VisualProps } from '../scenes/types';

const Soto: React.FC<VisualProps> = ({ accent, ink }) => {
  const f = useCurrentFrame();
  return (
    <Layer depth={1}>
      {[420, 540, 660].map((x, i) => <path key={x} d={`M ${x} 880 C ${x - 70} 810 ${x + 70} 750 ${x} 660`} pathLength={1} fill="none" stroke={ink} strokeOpacity="0.5" strokeWidth="14" strokeLinecap="round" transform={`translate(${float(f, 14, 80, i * 25)} 0)`} style={draw(f, 20 + i * 10, 55)} />)}
      <g transform={`translate(540 1060) scale(${Math.max(0, pop(f, 3))})`}>
        <path d="M -330 0 C -300 330 300 330 330 0 Z" fill="#f3ead8" />
        <path d="M -296 90 C -150 140 150 140 296 90" fill="none" stroke="#3567a8" strokeWidth="18" />
        <rect x="-130" y="232" width="260" height="42" rx="10" fill="#d9ccb4" />
        <ellipse rx="330" ry="92" fill="#f3ead8" />
        <ellipse rx="292" ry="72" fill="#d99a2b" />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d="M -30 0 q 30 -16 60 0" fill="none" stroke="#f6e3b0" strokeWidth="11" strokeLinecap="round" transform={`translate(${(random(`sx${i}`) - 0.5) * 420} ${(random(`sy${i}`) - 0.5) * 90}) rotate(${random(`sr${i}`) * 60 - 30})`} />)}
        <g transform="translate(-90 -8)"><ellipse rx="66" ry="36" fill="#fff" /><circle r="22" fill={accent} /></g>
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(random(`gx${i}`) - 0.5) * 450} cy={(random(`gy${i}`) - 0.5) * 100} r="9" fill="#5fa85a" />)}
      </g>
    </Layer>
  );
};
export default Soto;
