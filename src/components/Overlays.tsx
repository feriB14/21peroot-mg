import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import type { Cue } from '../subtitles/cues';
import { SANS } from '../engine/fonts';
import { progress } from '../animations/presets';

export const Particles: React.FC<{ seed: string; color: string; count?: number }> = ({ seed, color, count = 45 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const speed = 0.4 + random(`${seed}s${i}`) * 1.4;
        const y = (((random(`${seed}y${i}`) * 1920 - f * speed) % 1920) + 1920) % 1920;
        const x = random(`${seed}x${i}`) * 1080 + Math.sin(f / 40 + i) * 18;
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`${seed}r${i}`) * 3.5} fill={color} opacity={0.15 + 0.4 * Math.abs(Math.sin(f / 30 + i))} />;
      })}
    </>
  );
};

/** Color grading + vignette. */
export const Grade: React.FC<{ tint: string }> = ({ tint }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.62) 100%), linear-gradient(180deg, transparent 60%, ${tint}cc 100%)`, pointerEvents: 'none' }} />
);

export const Subtitles: React.FC<{ cues: Cue[]; color: string; accent: string }> = ({ cues, color, accent }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const local = f - Math.round(cue.start * 30);
  const words = cue.text.split(' ');
  const active = Math.floor(((t - cue.start) / (cue.end - cue.start)) * words.length);
  return (
    <div style={{ position: 'absolute', bottom: 360, left: 90, right: 130, textAlign: 'center', opacity: progress(local, 0, 6) }}>
      <span style={{ font: `600 40px/1.6 ${SANS}`, background: 'rgba(4,8,16,.66)', padding: '10px 22px', borderRadius: 14, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>
        {words.map((w, i) => <span key={i} style={{ color: i === active ? accent : color }}>{w} </span>)}
      </span>
    </div>
  );
};

export const Visualizer: React.FC<{ envelope: number[]; color: string }> = ({ envelope, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', bottom: 270, left: 0, right: 0, display: 'flex', gap: 7, justifyContent: 'center', alignItems: 'center', height: 60 }}>
      {Array.from({ length: 33 }, (_, i) => {
        const v = envelope[Math.max(0, f - Math.abs(i - 16))] ?? 0;
        return <div key={i} style={{ width: 6, height: 4 + v * 52 * (1 - Math.abs(i - 16) / 24), borderRadius: 3, background: color, opacity: 0.8 }} />;
      })}
    </div>
  );
};
