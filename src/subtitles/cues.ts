import type { Project } from '../config/schema';
import { buildTimeline } from '../engine/timeline';

export type Cue = { start: number; end: number; text: string };

export function splitLines(text: string, max = 54): string[] {
  const out: string[] = [];
  // Per kalimat, dibagi menjadi baris yang panjangnya seimbang (tanpa kata yatim).
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const words = sentence.split(/\s+/);
    const parts = Math.ceil(sentence.length / max);
    const target = sentence.length / parts;
    let line = '';
    let made = 1;
    for (const word of words) {
      if (line && made < parts && line.length + word.length / 2 > target) { out.push(line); line = ''; made++; }
      line = line ? `${line} ${word}` : word;
    }
    out.push(line);
  }
  return out;
}

/** Waktu dalam detik. `voice` = durasi file narasi per scene (bila ada) agar subtitle sinkron. */
export function buildCues(p: Project, voice: Record<string, number> = {}): Cue[] {
  return buildTimeline(p).slots.flatMap(({ scene, from }) => {
    const lines = splitLines(scene.narration);
    const chars = lines.reduce((a, l) => a + l.length, 0);
    const span = Math.min(voice[scene.id] ?? scene.duration - 1.6, scene.duration - 0.9);
    let t = from / p.fps + 0.7;
    return lines.map((text) => {
      const d = (span * text.length) / chars;
      const cue = { start: t, end: t + d, text };
      t += d;
      return cue;
    });
  });
}

const stamp = (s: number) => {
  const ms = Math.round(s * 1000);
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
};
export const toSrt = (cues: Cue[]) => cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n');
