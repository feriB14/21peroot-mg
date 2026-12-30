import { z } from 'zod';
import { VISUALS } from './visuals';

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'warna harus format #rrggbb');
export const TRANSITIONS = ['fade', 'slide', 'zoom', 'wipe', 'iris'] as const;
export const SFX = ['whoosh', 'chime', 'boom', 'tick'] as const;

const pose = z.object({ x: z.number().default(0), y: z.number().default(0), zoom: z.number().min(0.5).max(3).default(1) });

export const sceneSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  duration: z.number().min(3).max(60),
  visual: z.union([z.enum(VISUALS), z.string().regex(/^custom:[a-z0-9-]+$/, 'visual custom harus custom:nama-file')]),
  background: z.tuple([color, color]),
  accent: color.optional(),
  kicker: z.string().max(40),
  title: z.string().min(1).max(90),
  narration: z.string().min(1).max(400),
  camera: z.object({ from: pose, to: pose }),
  transitionIn: z.enum(TRANSITIONS),
  transitionOut: z.enum(TRANSITIONS),
  sfx: z.array(z.object({ at: z.number().min(0), type: z.enum(SFX) })).default([]),
});

export const projectSchema = z.strictObject({
  title: z.string().min(1).max(90),
  description: z.string(),
  duration: z.number().min(120, 'durasi minimal 120 detik'),
  fps: z.literal(30),
  width: z.literal(1080),
  height: z.literal(1920),
  theme: z.object({ text: color, accent: color, shadow: color }),
  subtitles: z.object({ enabled: z.boolean() }),
  audio: z.object({
    enabled: z.boolean(),
    music: z.string().nullable(),
    musicVolume: z.number().min(0).max(1),
    narrationDir: z.string().nullable(),
    ducking: z.number().min(0).max(1),
  }),
  visualizer: z.boolean(),
  tts: z.strictObject({
    engine: z.literal('edge'),
    voice: z.string().regex(/^[a-z]{2}-[A-Z]{2}-\w+Neural$/, 'contoh: id-ID-ArdiNeural'),
    rate: z.string().regex(/^[+-]\d{1,2}%$/, 'contoh: +0% atau -5%').default('+0%'),
  }).optional(),
  output: z.string().regex(/^[\w-]+\.mp4$/, 'nama output harus *.mp4 tanpa folder'),
  scenes: z.array(sceneSchema).min(12, 'minimal 12 scene'),
});

export type Project = z.infer<typeof projectSchema>;
export type Scene = z.infer<typeof sceneSchema>;

/** Validasi struktur + konsistensi timeline. Melempar Error dengan daftar masalah. */
export function parseProject(data: unknown): Project {
  const res = projectSchema.safeParse(data);
  if (!res.success) {
    throw new Error('Konfigurasi tidak valid:\n' + res.error.issues.map((i) => `- ${i.path.join('.')}: ${i.message}`).join('\n'));
  }
  const p = res.data;
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const s of p.scenes) {
    if (ids.has(s.id)) errors.push(`id scene ganda: ${s.id}`);
    ids.add(s.id);
    if (!Number.isInteger(s.duration * p.fps)) errors.push(`${s.id}: durasi harus kelipatan 1 frame`);
    for (const c of s.sfx) if (c.at >= s.duration) errors.push(`${s.id}: sfx di luar durasi scene`);
  }
  const total = p.scenes.reduce((a, s) => a + s.duration, 0);
  if (Math.abs(total - p.duration) > 1e-6) errors.push(`duration=${p.duration} tetapi total scene=${total}`);
  if (errors.length) throw new Error('Konfigurasi tidak valid:\n- ' + errors.join('\n- '));
  return p;
}
