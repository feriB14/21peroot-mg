import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import json from '../projects/default.json';
import { parseProject } from '../src/config/schema';
import { VISUALS } from '../src/config/visuals';
import { buildTimeline, fitToVoice, TRANSITION_FRAMES } from '../src/engine/timeline';
import { buildCues, toSrt } from '../src/subtitles/cues';
import { loadProject } from '../scripts/lib';

const project = parseProject(json);
const clone = () => structuredClone(json) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

describe('durasi scene & timeline', () => {
  const { slots, total } = buildTimeline(project);
  it('minimal 12 scene, 150 detik', () => {
    expect(slots.length).toBeGreaterThanOrEqual(12);
    expect(total).toBe(4500);
  });
  it('scene bersambung tanpa celah; overlap hanya sepanjang transisi', () => {
    slots.forEach((s, i) => {
      expect(s.from).toBe(i ? slots[i - 1].from + slots[i - 1].frames : 0);
      expect(s.length - s.frames).toBe(i === slots.length - 1 ? 0 : TRANSITION_FRAMES);
    });
  });
  it('12 visual berbeda dipakai', () => expect(new Set(project.scenes.map((s) => s.visual)).size).toBe(VISUALS.length));
  it('subtitle berurutan, tidak tumpang tindih, di dalam video', () => {
    const cues = buildCues(project);
    cues.forEach((c, i) => {
      expect(c.end).toBeGreaterThan(c.start);
      if (i) expect(c.start).toBeGreaterThanOrEqual(cues[i - 1].end - 1e-6);
    });
    expect(cues.at(-1)!.end).toBeLessThan(150);
    expect(toSrt(cues)).toMatch(/^1\n00:00:00,700 --> /);
  });
});

describe('konfigurasi tidak valid', () => {
  it.each([
    ['durasi total tidak cocok', (c: ReturnType<typeof clone>) => { c.scenes[0].duration = 20; }],
    ['kurang dari 12 scene', (c: ReturnType<typeof clone>) => { c.scenes.pop(); }],
    ['visual tidak dikenal', (c: ReturnType<typeof clone>) => { c.scenes[0].visual = 'x'; }],
    ['id ganda', (c: ReturnType<typeof clone>) => { c.scenes[1].id = c.scenes[0].id; }],
    ['fps salah', (c: ReturnType<typeof clone>) => { c.fps = 25; }],
    ['output berisi path', (c: ReturnType<typeof clone>) => { c.output = '../a.mp4'; }],
  ])('%s', (_, mutate) => {
    const c = clone();
    mutate(c);
    expect(() => parseProject(c)).toThrow(/tidak valid/);
  });
  it('asset hilang dilaporkan', async () => {
    const { writeFileSync, mkdtempSync } = await import('node:fs');
    const file = `${mkdtempSync('/tmp/peroot-')}/p.json`;
    const c = clone();
    c.audio.music = 'public/tidak-ada.mp3';
    writeFileSync(file, JSON.stringify(c));
    expect(() => loadProject(file, '')).toThrow(/Asset tidak ditemukan/);
  });
});

describe('font & komposisi', () => {
  it('file font tersedia lokal', () => {
    const require = createRequire(import.meta.url);
    for (const css of ['@fontsource/inter/latin-500.css', '@fontsource/inter/latin-600.css', '@fontsource/playfair-display/latin-700.css']) {
      const file = require.resolve(css);
      const woff = readFileSync(file, 'utf8').match(/url\(\.\/(files\/[^)]+\.woff2)\)/)![1];
      expect(existsSync(file.replace(/[^/]+$/, woff))).toBe(true);
    }
  });
  it('setiap nama visual punya komponen', () => {
    const src = readFileSync('src/scenes/index.ts', 'utf8');
    for (const v of VISUALS) expect(src).toContain(`${v}:`);
  });
  it('judul bisa dioverride', () => expect(loadProject('projects/default.json', 'Judul Baru').title).toBe('Judul Baru'));
});

describe('narasi TTS', () => {
  it('scene diperpanjang hanya bila suara kepanjangan', () => {
    const id = project.scenes[0].id;
    expect(fitToVoice(project, { [id]: 5 }).duration).toBe(150);
    const long = fitToVoice(project, { [id]: 14 });
    expect(long.scenes[0].duration).toBeCloseTo(15.5);
    expect(long.duration).toBeCloseTo(153);
    expect(buildTimeline(long).total).toBe(4590);
  });
  it('menerima suara Indonesia, menolak engine lain', () => {
    const c = clone();
    c.tts = { engine: 'edge', voice: 'id-ID-ArdiNeural' };
    expect(parseProject(c).tts?.rate).toBe('+0%');
    c.tts.engine = 'x';
    expect(() => parseProject(c)).toThrow(/tidak valid/);
  });
});
