import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { Layer } from '../camera/Camera';
import { draw, float, pop, progress, spin, stagger } from '../animations/presets';
import { Glow, Person } from '../components/Figures';
import { Label } from '../components/Text';
import type { VisualProps } from './types';

export const Network: React.FC<VisualProps> = ({ seed, accent, ink }) => {
  const f = useCurrentFrame();
  const nodes = Array.from({ length: 22 }, (_, i) => ({
    x: 110 + random(`${seed}x${i}`) * 860 + float(f, 18, 100, i * 13),
    y: 700 + random(`${seed}y${i}`) * 650 + float(f, 18, 130, i * 29),
  }));
  return (
    <>
      <Layer depth={0.35}><circle cx="540" cy="1030" r="430" fill="none" stroke={ink} strokeOpacity="0.12" />{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx="540" cy="1030" rx={Math.abs(Math.cos(f / 90 + i * 0.63)) * 430} ry="430" fill="none" stroke={ink} strokeOpacity="0.12" />)}</Layer>
      <Layer depth={1}>
        {nodes.map((n, i) => [1, 5].map((k) => { const m = nodes[(i + k) % nodes.length]; return <line key={`${i}-${k}`} x1={n.x} y1={n.y} x2={m.x} y2={m.y} pathLength={1} stroke={accent} strokeOpacity="0.4" strokeWidth="2" style={draw(f, stagger(i, 4, k * 8), 35)} />; }))}
        {nodes.map((n, i) => { const m = nodes[(i + 1) % nodes.length]; const t = ((f + i * 11) % 60) / 60; return f > 100 && <circle key={i} cx={n.x + (m.x - n.x) * t} cy={n.y + (m.y - n.y) * t} r="6" fill={ink} />; })}
        {nodes.map((n, i) => <circle key={i} cx={n.x} cy={n.y} r={Math.max(0, pop(f, stagger(i, 3))) * (i % 5 ? 12 : 24)} fill={accent} />)}
      </Layer>
    </>
  );
};

export const Screens: React.FC<VisualProps> = ({ seed, accent, ink, shadow }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Layer depth={0.6}>
        {Array.from({ length: 9 }, (_, i) => {
          const x = 130 + (i % 3) * 300, y = 660 + Math.floor(i / 3) * 290 + float(f, 16, 110, i * 17);
          return (
            <g key={i} transform={`translate(${x + 105} ${y + 130}) scale(${Math.max(0, pop(f, stagger(i, 6, 6)))}) translate(-105 -130)`}>
              <rect width="210" height="260" rx="24" fill="#0b1020" stroke={accent} strokeWidth="4" />
              <clipPath id={`${seed}c${i}`}><rect x="14" y="18" width="182" height="224" /></clipPath>
              <g clipPath={`url(#${seed}c${i})`}>
                {Array.from({ length: 8 }, (_, k) => { const yy = ((k * 56 - f * (1 + (i % 4))) % 448 + 448) % 448 - 30; return <g key={k}><circle cx="34" cy={yy + 14} r="12" fill={accent} opacity="0.8" /><rect x="56" y={yy + 4} width={60 + random(`${i}w${k}`) * 75} height="9" rx="4" fill={ink} opacity="0.7" /><rect x="56" y={yy + 20} width="60" height="7" rx="3" fill={ink} opacity="0.3" /></g>; })}
              </g>
            </g>
          );
        })}
      </Layer>
      <Layer depth={1.2}><Glow id={`${seed}g`} x={540} y={1450} r={330} color={accent} opacity={0.5 + 0.1 * Math.sin(f / 11)} /><Person x={540} y={1760} s={1.6} f={f} color={shadow} stride={0} /></Layer>
    </>
  );
};

export const Charts: React.FC<VisualProps> = ({ accent, ink }) => {
  const f = useCurrentFrame();
  const bars = [0.18, 0.24, 0.31, 0.45, 0.62, 0.9];
  return (
    <>
      <Layer depth={0.3}>{[0, 1, 2, 3, 4].map((i) => <line key={i} x1="100" x2="980" y1={1300 - i * 140} y2={1300 - i * 140} stroke={ink} strokeOpacity="0.14" />)}</Layer>
      <Layer depth={1}>
        {bars.map((v, i) => { const h = v * 560 * progress(f, stagger(i, 10, 20), 45); return <rect key={i} x={130 + i * 143} y={1300 - h} width="96" height={h} rx="12" fill={accent} opacity={0.4 + i * 0.12} />; })}
        <polyline points={bars.map((v, i) => `${178 + i * 143},${1240 - v * 580}`).join(' ')} pathLength={1} fill="none" stroke={ink} strokeWidth="9" strokeLinejoin="round" style={draw(f, 90, 90)} />
        {bars.map((v, i) => <circle key={i} cx={178 + i * 143} cy={1240 - v * 580} r={Math.max(0, pop(f, 100 + i * 15)) * 15} fill={ink} />)}
        <Label x={540} y={1360} at={40} color={ink} size={28}>Laju perubahan (ilustrasi, bukan data statistik)</Label>
      </Layer>
    </>
  );
};

/** Morphing path: radius per titik diinterpolasi antar tiga bentuk. */
export const Morph: React.FC<VisualProps> = ({ seed, accent, ink, envelope, from }) => {
  const f = useCurrentFrame();
  const N = 48;
  const shapes = [
    () => 250,
    (a: number) => 240 + 70 * Math.cos(a * 4),
    (a: number) => 230 + 45 * Math.sin(a * 7) + 35 * Math.cos(a * 3),
  ];
  const phase = f / 75;
  const i = Math.floor(phase) % 3;
  const t = progress((phase % 1) * 75, 25, 50);
  const level = envelope[from + f] ?? 0;
  const path = (scale: number) => 'M' + Array.from({ length: N }, (_, k) => {
    const a = (k / N) * Math.PI * 2;
    const r = (shapes[i](a) * (1 - t) + shapes[(i + 1) % 3](a) * t) * scale;
    return `${(540 + Math.cos(a) * r).toFixed(1)} ${(1020 + Math.sin(a) * r).toFixed(1)}`;
  }).join(' L') + 'Z';
  return (
    <>
      <Layer depth={0.4}>{Array.from({ length: 60 }, (_, k) => { const a = (k / 60) * Math.PI * 2 + f / 200; const len = 30 + level * 90 * random(`${seed}${k}`) + 14 * Math.sin(f / 8 + k); return <line key={k} x1={540 + Math.cos(a) * 360} y1={1020 + Math.sin(a) * 360} x2={540 + Math.cos(a) * (360 + len)} y2={1020 + Math.sin(a) * (360 + len)} stroke={accent} strokeWidth="7" strokeLinecap="round" opacity="0.55" />; })}</Layer>
      <Layer depth={1}>
        <Glow id={`${seed}g`} x={540} y={1020} r={480} color={accent} opacity={0.6} />
        <path d={path(1 + level * 0.08)} fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="7" />
        <path d={path(0.62)} fill="none" stroke={ink} strokeWidth="3" transform={`rotate(${spin(f, 14)} 540 1020)`} />
        <path d={path(0.3)} fill={ink} fillOpacity="0.85" transform={`rotate(${spin(f, -22)} 540 1020)`} />
      </Layer>
    </>
  );
};

export const Crowd: React.FC<VisualProps> = ({ seed, accent, shadow }) => {
  const f = useCurrentFrame();
  const row = (tag: string, n: number, y: number, s: number, color: string, speed: number) =>
    Array.from({ length: n }, (_, i) => {
      const dir = i % 2 ? 1 : -1;
      const x = ((random(`${seed}${tag}${i}`) * 1400 + f * speed * dir) % 1400 + 1400) % 1400 - 160;
      return <g key={i} transform={dir < 0 ? `translate(${x * 2} 0) scale(-1 1)` : undefined}><Person x={x} y={y} s={s} f={f} phase={i * 9} color={color} /></g>;
    });
  return (
    <>
      <Layer depth={0.45}>{row('a', 12, 1060, 0.65, '#3b4466', 2.2)}</Layer>
      <Layer depth={0.75}>{row('b', 9, 1270, 0.95, '#232b49', 3.4)}</Layer>
      <Layer depth={1}><Glow id={`${seed}g`} x={540} y={1330} r={360} color={accent} opacity={progress(f, 45, 45)} /><Person x={540} y={1500} s={1.3} f={f} color={shadow} stride={0} /></Layer>
      <Layer depth={1.35}>{row('c', 3, 1920, 1.9, shadow, 6)}</Layer>
    </>
  );
};
