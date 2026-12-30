import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { availableParallelism } from 'node:os';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { ensureBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { buildTimeline, fitToVoice } from '../src/engine/timeline';
import type { Project } from '../src/config/schema';
import { buildCues, toSrt } from '../src/subtitles/cues';
import { arg, configPath, duration, ffmpeg, flag, loadProject, narrationFiles } from './lib';
import { qc } from './qc';

const sourceHash = (extra: string) => {
  const h = createHash('sha1').update(extra);
  for (const f of readdirSync('src', { recursive: true }).map(String).sort()) {
    const full = path.join('src', f);
    if (statSync(full).isFile()) h.update(readFileSync(full));
  }
  return h.digest('hex').slice(0, 10);
};

function synthesize(p: Project): Record<string, string> {
  if (!p.tts || !p.audio.enabled) return {};
  const local = narrationFiles(p);
  const dir = path.join('output/tts', p.output.replace(/\.mp4$/, ''));
  mkdirSync(dir, { recursive: true });
  const jobs = p.scenes.filter((s) => !local[s.id]).map((s) => ({ id: s.id, text: s.narration, file: path.join(dir, `${s.id}.mp3`) }));
  writeFileSync(`${dir}/jobs.json`, JSON.stringify({ voice: p.tts.voice, rate: p.tts.rate, jobs }));
  console.log(`Membuat narasi TTS (${p.tts.voice}) untuk ${jobs.length} scene...`);
  execFileSync('python3', ['scripts/tts.py', `${dir}/jobs.json`], { stdio: 'inherit' });
  return Object.fromEntries(jobs.map((j) => [j.id, j.file]));
}

async function main() {
  const loaded = loadProject(configPath());
  const preview = flag('preview');
  const stills = flag('stills');
  const draft = preview || stills;
  mkdirSync('output', { recursive: true });

  // Rekaman sendiri didahulukan; TTS hanya mengisi scene yang belum punya rekaman.
  const voices = { ...synthesize(loaded), ...narrationFiles(loaded) };
  const lengths = Object.fromEntries(Object.entries(voices).map(([id, f]) => [id, duration(f)]));
  const project = fitToVoice(loaded, lengths);
  const { slots, total } = buildTimeline(project);
  const cues = buildCues(project, lengths);
  const base = path.join('output', project.output.replace(/\.mp4$/, ''));
  writeFileSync(`${base}.srt`, toSrt(cues));

  let envelope: number[] = [];
  if (project.audio.enabled) {
    console.log('Membuat audio...');
    writeFileSync('output/audio-spec.json', JSON.stringify({
      total: total / project.fps, fps: project.fps, music: project.audio.music,
      musicVolume: project.audio.musicVolume, ducking: project.audio.ducking,
      scenes: slots.map(({ scene, from }) => ({ start: from / project.fps, sfx: scene.sfx, narration: voices[scene.id] ?? null })),
    }));
    execFileSync('python3', ['scripts/audio.py', 'output/audio-spec.json', 'output/audio.wav', 'output/envelope.json'], { stdio: 'inherit' });
    envelope = JSON.parse(readFileSync('output/envelope.json', 'utf8'));
  }

  const browserExecutable = process.env.BROWSER_EXECUTABLE || null;
  if (!browserExecutable) await ensureBrowser();
  console.log('Bundling...');
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
  const inputProps = { project, cues, envelope };
  const chromiumOptions = { gl: 'swangle' as const };
  const composition = await selectComposition({ serveUrl, id: 'Main', inputProps, browserExecutable, chromiumOptions });
  const common = { serveUrl, composition, inputProps, browserExecutable, chromiumOptions };

  if (stills) {
    mkdirSync('output/stills', { recursive: true });
    for (const [i, s] of slots.entries()) {
      await renderStill({ ...common, frame: s.from + Math.floor(s.frames * 0.7), scale: 1 / 3, output: `output/stills/${String(i).padStart(2, '0')}.png` });
    }
    ffmpeg('-framerate', '1', '-i', 'output/stills/%02d.png', '-vf', 'tile=6x' + Math.ceil(slots.length / 6), '-frames:v', '1', 'output/contact-sheet.png');
    console.log('output/contact-sheet.png');
    return;
  }

  const video = { ...common, codec: 'h264' as const, pixelFormat: 'yuv420p' as const, colorSpace: 'bt709' as const, imageFormat: 'jpeg' as const, jpegQuality: 90, crf: 21, x264Preset: 'veryfast' as const, muted: true, scale: draft ? 1 / 3 : 1, concurrency: Math.min(Number(process.env.RENDER_CONCURRENCY || 2), availableParallelism()) };
  const dir = path.join('output/chunks', sourceHash(JSON.stringify(inputProps) + (preview ? 'preview' : `full-${process.env.CHUNK_FRAMES || 450}`)));
  mkdirSync(dir, { recursive: true });

  // Preview: 1 detik (melewati batas masuk scene) dari tiap scene. Full: potongan 450 frame, bisa dilanjutkan.
  const size = Number(process.env.CHUNK_FRAMES || 450);
  const ranges: [number, number][] = preview
    ? slots.map((s) => [s.from + 5, s.from + 34])
    : Array.from({ length: Math.ceil(total / size) }, (_, i) => [i * size, Math.min(total, (i + 1) * size) - 1]);
  let budget = Number(arg('max-chunks') || Infinity);
  const parts: string[] = [];
  for (const [i, frameRange] of ranges.entries()) {
    const out = path.join(dir, `${String(i).padStart(3, '0')}.mp4`);
    parts.push(out);
    if (existsSync(out)) continue;
    if (budget-- <= 0) { console.log(`Berhenti di potongan ${i}/${ranges.length}; jalankan lagi untuk melanjutkan.`); return; }
    const start = Date.now();
    await renderMedia({ ...video, frameRange, outputLocation: `${out}.tmp.mp4` });
    renameSync(`${out}.tmp.mp4`, out);
    console.log(`Potongan ${i + 1}/${ranges.length} (frame ${frameRange.join('-')}) selesai ${(Date.now() - start) / 1000}s`);
  }
  writeFileSync(path.join(dir, 'list.txt'), parts.map((p) => `file '${path.resolve(p)}'`).join('\n'));
  const concat = ['-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt')];

  if (preview) {
    ffmpeg(...concat, '-c', 'copy', '-movflags', '+faststart', 'output/preview.mp4');
    console.log('output/preview.mp4');
    return;
  }
  const final = path.join('output', project.output);
  const audio = project.audio.enabled
    ? ['-i', 'output/audio.wav', '-map', '0:v', '-map', '1:a', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2']
    : [];
  ffmpeg(...concat, ...audio, '-c:v', 'copy', '-t', String(total / project.fps), '-movflags', '+faststart', final);
  qc(final, project);
  console.log(`Selesai: ${final}`);
}

main().catch((e) => {
  console.error('RENDER GAGAL:', e instanceof Error ? e.stack : e);
  process.exit(1);
});
