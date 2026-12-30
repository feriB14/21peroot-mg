import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Scene } from '../config/schema';
import { progress } from '../animations/presets';
import { TRANSITION_FRAMES as T } from '../engine/timeline';

export const Transition: React.FC<{ enter: Scene['transitionIn']; exit: Scene['transitionOut']; frames: number; first: boolean; children: React.ReactNode }> = ({ enter, exit, frames, first, children }) => {
  const f = useCurrentFrame();
  const i = first ? 1 : progress(f, 0, T);
  const o = progress(f, frames, T);
  const style: React.CSSProperties = {};
  const transform: string[] = [];
  if (i < 1) {
    if (enter === 'fade') style.opacity = i;
    if (enter === 'slide') transform.push(`translateY(${(1 - i) * 100}%)`);
    if (enter === 'zoom') { style.opacity = i; transform.push(`scale(${1.25 - 0.25 * i})`); }
    if (enter === 'wipe') style.clipPath = `inset(0 ${(1 - i) * 100}% 0 0)`;
    if (enter === 'iris') style.clipPath = `circle(${i * 1150}px at 50% 50%)`;
  }
  if (o > 0) {
    if (exit === 'fade' || exit === 'iris') style.opacity = 1 - o * 0.6;
    if (exit === 'slide') transform.push(`translateY(${-o * 25}%)`);
    if (exit === 'zoom') transform.push(`scale(${1 + o * 0.2})`);
    if (exit === 'wipe') transform.push(`translateX(${-o * 20}%)`);
  }
  return <AbsoluteFill style={{ ...style, transform: transform.join(' ') || undefined }}>{children}</AbsoluteFill>;
};
