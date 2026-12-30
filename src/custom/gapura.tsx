import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Layer } from '../camera/Camera';
import { draw, pop, progress } from '../animations/presets';
import type { VisualProps } from '../scenes/types';

/** Ilustrasi bergaya gapura bersayap (bukan replika persis). */
const Gapura: React.FC<VisualProps> = ({ accent, ink, shadow }) => {
  const f = useCurrentFrame();
  const stone = '#b9785a';
  const rise = (at: number) => `translate(0 ${(1 - progress(f, at, 30)) * 90})`;
  const wing = (
    <g>
      <path d="M 150 1300 V 1120 C 230 1110 250 1050 330 1040 C 300 1000 330 960 400 950 C 370 1030 430 1070 380 1130 C 450 1160 420 1250 450 1300 Z" fill={stone} />
      {[0, 1, 2].map((i) => <path key={i} d={`M 165 ${1260 - i * 55} C 260 ${1250 - i * 55} 280 ${1185 - i * 55} ${360 - i * 25} ${1150 - i * 55}`} pathLength={1} fill="none" stroke={accent} strokeWidth="8" strokeLinecap="round" style={draw(f, 45 + i * 12, 40)} />)}
    </g>
  );
  return (
    <>
      <Layer depth={0.4}><circle cx="540" cy="970" r={380 * Math.max(0, pop(f, 4))} fill={accent} opacity="0.14" /></Layer>
      <Layer depth={1}>
        <g transform={`translate(540 0) ${rise(20)}`}>{wing}<g transform="scale(-1 1)">{wing}</g></g>
        <g transform={rise(0)}>
          <path d="M 380 1330 V 960 H 700 V 1330 H 610 V 1110 C 610 1020 470 1020 470 1110 V 1330 Z" fill={stone} />
          {[[350, 920, 380], [390, 870, 300], [430, 820, 220], [470, 770, 140], [505, 715, 70]].map(([x, y, w], i) => (
            <g key={y} opacity={progress(f, 15 + i * 7, 15)}><rect x={x} y={y} width={w} height="44" rx="6" fill={stone} /><rect x={x} y={y + 38} width={w} height="8" fill={accent} /></g>
          ))}
          <circle cx="540" cy="1000" r={26 * Math.max(0, pop(f, 55))} fill={ink} />
        </g>
        {[0, 1, 2].map((i) => <rect key={i} x={260 - i * 55} y={1328 + i * 34} width={560 + i * 110} height="34" fill={i % 2 ? shadow : '#7d4f3f'} />)}
      </Layer>
    </>
  );
};
export default Gapura;
