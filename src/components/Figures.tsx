import React from 'react';
import { random } from 'remotion';

/** Karakter berjalan: ayunan kaki/lengan dari nomor frame. `stride` 0 = diam. */
export const Person: React.FC<{ x: number; y: number; s?: number; f: number; phase?: number; color: string; stride?: number }> = ({ x, y, s = 1, f, phase = 0, color, stride = 1 }) => {
  const w = Math.sin((f + phase) / 6) * 26 * stride;
  const bob = Math.abs(Math.cos((f + phase) / 6)) * 7 * stride;
  const limb = (px: number, py: number, angle: number, len: number, width: number) => (
    <line x1={px} y1={py} x2={px} y2={py + len} stroke={color} strokeWidth={width} strokeLinecap="round" transform={`rotate(${angle} ${px} ${py})`} />
  );
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      {limb(0, -100, w, 100, 24)}{limb(0, -100, -w, 100, 24)}
      {limb(0, -200, -w * 0.8, 85, 17)}
      <path d="M -26 -205 Q 0 -228 26 -205 L 19 -95 L -19 -95 Z" fill={color} />
      {limb(0, -200, w * 0.8, 85, 17)}
      <circle cx="0" cy="-252" r="30" fill={color} />
    </g>
  );
};

export const Ridge: React.FC<{ seed: string; base: number; amp: number; color: string }> = ({ seed, base, amp, color }) => {
  const pts = Array.from({ length: 13 }, (_, i) => `${-200 + i * 125},${base - random(`${seed}${i}`) * amp}`);
  return <polygon points={`-200,2100 ${pts.join(' ')} 1300,2100`} fill={color} />;
};

export const Glow: React.FC<{ id: string; x: number; y: number; r: number; color: string; opacity?: number }> = ({ id, x, y, r, color, opacity = 1 }) => (
  <g opacity={opacity}>
    <radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity="0.9" /><stop offset="0.3" stopColor={color} stopOpacity="0.3" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);
