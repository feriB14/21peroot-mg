import type { Project, Scene } from '../config/schema';

export const TRANSITION_FRAMES = 20;
export type Slot = { scene: Scene; from: number; frames: number; length: number };

/** `frames` = porsi scene di timeline; `length` = termasuk overlap untuk transisi ke scene berikutnya. */
export function buildTimeline(p: Project): { slots: Slot[]; total: number } {
  let from = 0;
  const slots = p.scenes.map((scene, i) => {
    const frames = Math.round(scene.duration * p.fps);
    const slot = { scene, from, frames, length: frames + (i < p.scenes.length - 1 ? TRANSITION_FRAMES : 0) };
    from += frames;
    return slot;
  });
  return { slots, total: from };
}

/** Perpanjang scene yang narasinya lebih panjang dari durasinya (0,7 s jeda awal + 0,8 s akhir). */
export function fitToVoice(p: Project, voice: Record<string, number>): Project {
  const scenes = p.scenes.map((s) => {
    const need = Math.ceil(((voice[s.id] ?? 0) + 1.5) * p.fps) / p.fps;
    return voice[s.id] && need > s.duration ? { ...s, duration: need } : s;
  });
  const frames = scenes.reduce((a, s) => a + Math.round(s.duration * p.fps), 0);
  return { ...p, scenes, duration: frames / p.fps };
}
