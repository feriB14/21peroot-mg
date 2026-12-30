import React from 'react';
import { useCurrentFrame } from 'remotion';
import { fadeIn, float, pop, progress, reveal, stagger } from '../animations/presets';
import { DISPLAY, SANS } from '../engine/fonts';

/** Kinetic typography: tiap kata naik dengan spring, lalu seluruh blok melayang pelan. */
export const Heading: React.FC<{ kicker: string; title: string; color: string; accent: string; frames: number }> = ({ kicker, title, color, accent, frames }) => {
  const f = useCurrentFrame();
  const out = 1 - progress(f, frames - 14, 14);
  const words = title.split(' ');
  return (
    <div style={{ position: 'absolute', top: 190, left: 90, right: 90, opacity: out, transform: `translateY(${float(f, 6, 160)}px)` }}>
      <div style={{ font: `600 30px ${SANS}`, letterSpacing: 8, textTransform: 'uppercase', color: accent, ...reveal(f, 8) }}>{kicker}</div>
      <div style={{ height: 3, width: progress(f, 12, 36) * 180, background: accent, margin: '22px 0 30px' }} />
      <div style={{ font: `700 ${title.length > 36 ? 72 : 88}px/1.14 ${DISPLAY}`, color, display: 'flex', flexWrap: 'wrap', columnGap: 20, textShadow: '0 4px 30px rgba(0,0,0,.55)' }}>
        {words.map((w, i) => {
          const s = pop(f, stagger(i, 4, 14));
          return <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, s), transform: `translateY(${(1 - s) * 70}px) rotate(${(1 - s) * 4}deg)` }}>{w}</span>;
        })}
      </div>
    </div>
  );
};

export const Label: React.FC<{ x: number; y: number; at: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, at, color, size = 30, children }) => {
  const f = useCurrentFrame();
  return <text x={x} y={y} textAnchor="middle" fill={color} style={{ font: `600 ${size}px ${SANS}`, ...fadeIn(f, at) }}>{children}</text>;
};
