import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { Layer } from '../camera/Camera';
import { draw, float, pop, progress, stagger } from '../animations/presets';
import { Glow, Person, Ridge } from '../components/Figures';
import type { VisualProps } from './types';

export const Dawn: React.FC<VisualProps> = ({ seed, accent, shadow, ink, frames }) => {
  const f = useCurrentFrame();
  const sun = 1250 - progress(f, 0, frames) * 330;
  return (
    <>
      <Layer depth={0.2}>
        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={random(`a${i}`) * 1080} cy={random(`b${i}`) * 900} r={1 + random(`c${i}`) * 2} fill={ink} opacity={(1 - progress(f, 0, frames)) * (0.4 + 0.4 * Math.sin(f / 9 + i))} />)}
        <Glow id={`${seed}g`} x={540} y={sun} r={720} color={accent} />
        <circle cx="540" cy={sun} r="150" fill={accent} />
      </Layer>
      <Layer depth={0.5}><Ridge seed={`${seed}a`} base={1270} amp={280} color="#2c3153" /></Layer>
      <Layer depth={0.8}><Ridge seed={`${seed}b`} base={1430} amp={210} color="#171d38" /></Layer>
      <Layer depth={1.15}>
        <Ridge seed={`${seed}c`} base={1640} amp={100} color={shadow} />
        <Person x={240 + f * 1.1} y={1600} s={0.75} f={f} color={shadow} />
      </Layer>
    </>
  );
};

export const Village: React.FC<VisualProps> = ({ seed, accent, shadow, frames }) => {
  const f = useCurrentFrame();
  const house = (x: number, y: number, s: number, i: number) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -130 0 V -150 H 130 V 0 Z" fill="#20253b" />
      <path d="M -170 -140 L -60 -280 H 60 L 170 -140 Z" fill="#141829" />
      <rect x="-80" y="-105" width="55" height="60" fill={accent} opacity={progress(f, 30 + i * 18, 20) * (0.85 + 0.15 * Math.sin(f / 7 + i))} />
      <rect x="35" y="-110" width="55" height="110" fill={shadow} />
      {[0, 1, 2].map((k) => <circle key={k} cx={60 + Math.sin(f / 25 + k) * 18} cy={-290 - ((f * 1.2 + k * 60) % 180)} r={14 + ((f * 1.2 + k * 60) % 180) / 8} fill="#fff" opacity={0.12 * (1 - ((f * 1.2 + k * 60) % 180) / 180)} />)}
    </g>
  );
  const palm = (x: number, y: number, s: number, p: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 0 Q 35 -220 10 -430" stroke="#0d1120" strokeWidth="26" fill="none" />
      {[-160, -110, -60, -10, 40].map((a) => <path key={a} d="M 0 0 Q 100 -55 210 25 Q 100 -5 0 0" fill="#0d1120" transform={`translate(10 -430) rotate(${a + float(f, 4, 80, p + a)})`} />)}
    </g>
  );
  return (
    <>
      <Layer depth={0.3}><Glow id={`${seed}m`} x={820} y={730} r={330} color="#dfe8ff" opacity={0.6} /><circle cx="820" cy="730" r="70" fill="#eef2ff" /><Ridge seed={seed} base={1250} amp={200} color="#2a3352" /></Layer>
      <Layer depth={0.9}>{house(300, 1300, 1, 0)}{house(760, 1260, 0.8, 1)}{palm(120, 1330, 1, 0)}{palm(960, 1320, 1.15, 40)}<rect x="-200" y="1295" width="1500" height="800" fill="#10152a" /></Layer>
      <Layer depth={1.2}><Person x={-60 + (f / frames) * 760} y={1520} f={f} color="#c9b8a6" /><Glow id={`${seed}l`} x={-20 + (f / frames) * 760} y={1390} r={140} color={accent} /></Layer>
    </>
  );
};

export const Sprout: React.FC<VisualProps> = ({ seed, accent, shadow, frames }) => {
  const f = useCurrentFrame();
  const leaf = (x: number, y: number, a: number, at: number) => (
    <g transform={`translate(${x} ${y}) rotate(${a + float(f, 3, 70, at)}) scale(${Math.max(0, pop(f, at))})`}>
      <path d="M 0 0 Q 90 -95 210 -10 Q 100 55 0 0 Z" fill="#6fcf8f" />
      <path d="M 8 0 Q 90 -28 180 -10" stroke="#2f7a52" strokeWidth="5" fill="none" />
    </g>
  );
  return (
    <>
      <Layer depth={0.25}>
        <Glow id={`${seed}g`} x={540} y={1150} r={800} color={accent} opacity={0.4 + 0.5 * progress(f, 0, frames)} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d="M 540 1150 L 505 150 L 575 150 Z" fill={accent} opacity={0.07} transform={`rotate(${i * (360 / 14) + f / 8} 540 1150)`} />)}
      </Layer>
      <Layer depth={1}>
        <path d="M 540 1320 C 500 1150 590 1050 540 830" pathLength={1} stroke="#6fcf8f" strokeWidth="22" fill="none" strokeLinecap="round" style={draw(f, 10, 80)} />
        {leaf(532, 1100, -160, stagger(0, 22, 55))}{leaf(548, 1010, -20, stagger(1, 22, 55))}{leaf(540, 840, -110, stagger(2, 22, 55))}{leaf(540, 840, -55, stagger(3, 22, 55))}
        <ellipse cx="540" cy="1350" rx="420" ry="70" fill={shadow} />
        <Person x={790} y={1340} s={0.8} f={f} color={shadow} stride={0} />
      </Layer>
    </>
  );
};
