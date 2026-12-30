import { Easing, interpolate, spring } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Progres 0..1 mulai frame `at` selama `dur`. */
export const progress = (frame: number, at: number, dur: number, easing = ease) =>
  interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing });
export const pop = (frame: number, at: number, fps = 30) => spring({ frame: frame - at, fps, config: { damping: 14, mass: 0.7 } });
export const stagger = (index: number, step = 4, base = 0) => base + index * step;

export const fadeIn = (f: number, at = 0, d = 18) => ({ opacity: progress(f, at, d) });
export const rise = (f: number, at = 0, dist = 60, d = 24) => ({ opacity: progress(f, at, d), transform: `translateY(${(1 - progress(f, at, d)) * dist}px)` });
export const scaleIn = (f: number, at = 0) => ({ opacity: progress(f, at, 10), transform: `scale(${pop(f, at)})` });
export const spin = (f: number, degPerSec: number) => (f / 30) * degPerSec;
export const float = (f: number, amp = 12, period = 90, phase = 0) => Math.sin(((f + phase) / period) * Math.PI * 2) * amp;
/** Path drawing: pasang pathLength={1} pada elemen SVG. */
export const draw = (f: number, at: number, d = 45) => ({ strokeDasharray: 1, strokeDashoffset: 1 - progress(f, at, d), opacity: f < at ? 0 : 1 });
/** Mask reveal dari kiri ke kanan. */
export const reveal = (f: number, at: number, d = 24) => ({ clipPath: `inset(-20% ${(1 - progress(f, at, d)) * 100}% -20% 0)` });
