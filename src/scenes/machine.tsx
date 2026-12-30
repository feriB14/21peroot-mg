import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { Layer } from '../camera/Camera';
import { draw, float, pop, progress, spin, stagger } from '../animations/presets';
import { Glow, Person } from '../components/Figures';
import type { VisualProps } from './types';

export const Clock: React.FC<VisualProps> = ({ seed, accent, ink }) => {
  const f = useCurrentFrame();
  const speed = 6 + progress(f, 60, 240) * 90;
  return (
    <>
      <Layer depth={0.4}>
        {[380, 470, 570].map((r, i) => <circle key={r} cx="540" cy="1020" r={r} fill="none" stroke={ink} strokeOpacity={0.16} strokeWidth="2" strokeDasharray={`${4 + i * 8} 22`} transform={`rotate(${spin(f, (i % 2 ? -1 : 1) * (4 + i * 2))} 540 1020)`} />)}
      </Layer>
      <Layer depth={1}>
        <Glow id={`${seed}g`} x={540} y={1020} r={520} color={accent} opacity={0.35} />
        <circle cx="540" cy="1020" r="300" pathLength={1} fill="rgba(0,0,0,.3)" stroke={accent} strokeWidth="10" style={draw(f, 6, 50)} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="540" y1="750" x2="540" y2="790" stroke={ink} strokeWidth="8" opacity={progress(f, stagger(i, 3, 20), 12)} transform={`rotate(${i * 30} 540 1020)`} />)}
        <line x1="540" y1="1045" x2="540" y2="870" stroke={ink} strokeWidth="18" strokeLinecap="round" transform={`rotate(${spin(f, speed / 12)} 540 1020)`} />
        <line x1="540" y1="1060" x2="540" y2="790" stroke={accent} strokeWidth="9" strokeLinecap="round" transform={`rotate(${spin(f, speed)} 540 1020)`} />
        <circle cx="540" cy="1020" r="20" fill={ink} />
      </Layer>
    </>
  );
};

const gear = (teeth: number, r: number) =>
  Array.from({ length: teeth * 4 }, (_, i) => {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r * 0.83;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');

export const Gears: React.FC<VisualProps> = ({ accent, shadow }) => {
  const f = useCurrentFrame();
  const g = (x: number, y: number, r: number, teeth: number, dir: number, color: string, at: number) => (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0, pop(f, at))}) rotate(${spin(f, (dir * 260) / teeth)})`}>
      <polygon points={gear(teeth, r)} fill={color} /><circle r={r * 0.45} fill={shadow} /><circle r={r * 0.2} fill={color} />
    </g>
  );
  return (
    <>
      <Layer depth={0.45}>
        {[120, 320, 820].map((x, i) => (
          <g key={x}>
            <rect x={x} y={1050 - i * 40} width="70" height="600" fill="#2b2433" />
            {[0, 1, 2, 3].map((k) => { const t = (f * 1.4 + k * 55) % 220; return <circle key={k} cx={x + 35 + t * 0.5 + float(f, 10, 50, k * 20)} cy={1030 - i * 40 - t} r={25 + t / 4} fill="#cbb" opacity={0.18 * (1 - t / 220)} />; })}
          </g>
        ))}
        <path d="M -100 1330 L 100 1220 V 1330 L 300 1220 V 1330 L 500 1220 V 1330 L 700 1220 V 1330 H 1200 V 2000 H -100 Z" fill="#1b1622" />
      </Layer>
      <Layer depth={1}>{g(400, 930, 230, 14, 1, accent, 8)}{g(736, 1085, 150, 9, -1, '#d8cbb8', 18)}{g(700, 750, 100, 6, -1, '#8d7a75', 28)}</Layer>
      <Layer depth={1.25}>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={((i * 170 + f * 5) % 1530) - 220} y="1600" width="110" height="80" rx="10" fill={shadow} />)}<rect x="-200" y="1680" width="1500" height="20" fill={accent} /></Layer>
    </>
  );
};

export const City: React.FC<VisualProps> = ({ seed, accent, shadow }) => {
  const f = useCurrentFrame();
  const row = (tag: string, base: number, width: number, maxH: number, color: string, lit: boolean) =>
    Array.from({ length: Math.ceil(1500 / width) }, (_, i) => {
      const h = maxH * (0.45 + random(`${seed}${tag}${i}`) * 0.55);
      const x = -200 + i * width;
      const grow = Math.min(1, pop(f, stagger(i, 3, 4)));
      return (
        <g key={i} transform={`translate(0 ${(1 - grow) * h})`}>
          <rect x={x} y={base - h} width={width - 14} height={h + 800} fill={color} />
          {lit && Array.from({ length: Math.floor(h / 55) * 3 }, (_, k) => random(`${tag}${i}-${k}`) > 0.35 && (
            <rect key={k} x={x + 16 + (k % 3) * ((width - 44) / 3)} y={base - h + 24 + Math.floor(k / 3) * 55} width="20" height="28" fill={accent} opacity={progress(f, 30 + random(`t${i}-${k}`) * 180, 8)} />
          ))}
        </g>
      );
    });
  return (
    <>
      <Layer depth={0.3}>{row('far', 1280, 130, 450, '#1d2746', false)}</Layer>
      <Layer depth={0.8}>{row('mid', 1430, 170, 620, '#111931', true)}</Layer>
      <Layer depth={1.2}>
        <rect x="-200" y="1420" width="1500" height="700" fill={shadow} />
        {Array.from({ length: 10 }, (_, i) => { const x = ((random(`car${i}`) * 1500 + f * (i % 2 ? 9 : -9)) % 1500 + 1500) % 1500 - 200; return <rect key={i} x={x} y={1470 + (i % 2) * 55} width="90" height="7" rx="4" fill={i % 2 ? accent : '#ff6b6b'} />; })}
      </Layer>
    </>
  );
};

export const Paths: React.FC<VisualProps> = ({ accent, ink, shadow, frames }) => {
  const f = useCurrentFrame();
  const walk = progress(f, 20, frames * 0.6);
  return (
    <>
      <Layer depth={0.5}><Glow id="pg1" x={180} y={720} r={340} color={accent} opacity={progress(f, 80, 40)} /><Glow id="pg2" x={900} y={720} r={340} color="#8fb8ff" opacity={progress(f, 110, 40)} /></Layer>
      <Layer depth={1}>
        <path d="M 540 1700 C 540 1350 540 1180 540 1100" pathLength={1} stroke={ink} strokeWidth="60" fill="none" strokeLinecap="round" style={draw(f, 0, 40)} />
        <path d="M 540 1100 C 520 900 250 920 180 720" pathLength={1} stroke={accent} strokeWidth="44" fill="none" strokeLinecap="round" style={draw(f, 45, 60)} />
        <path d="M 540 1100 C 560 900 830 920 900 720" pathLength={1} stroke="#8fb8ff" strokeWidth="44" fill="none" strokeLinecap="round" style={draw(f, 75, 60)} />
        <Person x={540} y={1620 - walk * 500} s={1 - walk * 0.3} f={f} color={shadow} stride={walk < 1 ? 1 : 0} />
      </Layer>
    </>
  );
};
