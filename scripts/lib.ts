import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseProject, type Project } from '../src/config/schema';

export const arg = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : undefined; };
export const flag = (name: string) => process.argv.includes(`--${name}`);
export const configPath = () => arg('config') || process.env.PROJECT_CONFIG || 'projects/default.json';

export function loadProject(file: string, title = process.env.VIDEO_TITLE): Project {
  if (!existsSync(file)) throw new Error(`File konfigurasi tidak ditemukan: ${file}`);
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (title?.trim()) data.title = title.trim();
  const project = parseProject(data);
  const missing = [project.audio.music, project.audio.narrationDir].filter((p): p is string => !!p && !existsSync(p));
  if (project.audio.enabled && missing.length) throw new Error(`Asset tidak ditemukan: ${missing.join(', ')}`);
  for (const { visual } of project.scenes) {
    const name = visual.startsWith('custom:') && visual.slice(7);
    if (name && !existsSync(`src/custom/${name}.tsx`)) throw new Error(`Visual tidak ditemukan: src/custom/${name}.tsx`);
  }
  return project;
}

export function narrationFiles(p: Project): Record<string, string> {
  const dir = p.audio.narrationDir;
  if (!p.audio.enabled || !dir) return {};
  return Object.fromEntries(p.scenes.flatMap((s) => {
    const file = ['wav', 'mp3'].map((e) => path.join(dir, `${s.id}.${e}`)).find((f) => existsSync(f));
    return file ? [[s.id, file]] : [];
  }));
}

export const ffmpeg = (...args: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
export const duration = (file: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
