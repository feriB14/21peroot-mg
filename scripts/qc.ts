import { execFileSync, spawnSync } from 'node:child_process';
import { closeSync, existsSync, openSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Project } from '../src/config/schema';
import { buildTimeline } from '../src/engine/timeline';
import { configPath, loadProject } from './lib';

/** Urutan box MP4 tingkat atas, untuk memastikan moov ada sebelum mdat (fast start). */
export function topBoxes(file: string): string[] {
  const fd = openSync(file, 'r');
  const size = statSync(file).size;
  const head = Buffer.alloc(16);
  const boxes: string[] = [];
  for (let pos = 0; pos + 8 <= size;) {
    readSync(fd, head, 0, 16, pos);
    let len = head.readUInt32BE(0);
    if (len === 1) len = Number(head.readBigUInt64BE(8));
    boxes.push(head.toString('latin1', 4, 8));
    if (len < 8) break;
    pos += len;
  }
  closeSync(fd);
  return boxes;
}

export function qc(file: string, p: Project) {
  const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', file]).toString());
  const v = info.streams.find((s: { codec_type: string }) => s.codec_type === 'video');
  const a = info.streams.find((s: { codec_type: string }) => s.codec_type === 'audio');
  const { total } = buildTimeline(p);
  const dur = Number(info.format.duration);
  const srt = path.join(path.dirname(file), path.basename(file, '.mp4') + '.srt');
  const boxes = topBoxes(file);
  const decode = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'null', '-']);
  const checks: [string, boolean, unknown][] = [
    ['resolusi', v?.width === p.width && v?.height === p.height, `${v?.width}x${v?.height}`],
    ['frame rate', v?.r_frame_rate === '30/1' && v?.avg_frame_rate === '30/1', v?.avg_frame_rate],
    ['codec video', v?.codec_name === 'h264', v?.codec_name],
    ['pixel format', v?.pix_fmt === 'yuv420p', v?.pix_fmt],
    ['total frame', Number(v?.nb_read_packets) === total, `${v?.nb_read_packets}/${total}`],
    ['durasi >= 120s', dur >= 120 && Math.abs(dur - total / p.fps) < 0.2, dur],
    ['audio AAC', !p.audio.enabled || a?.codec_name === 'aac', a?.codec_name ?? 'tanpa audio'],
    ['subtitle SRT', !p.subtitles.enabled || (existsSync(srt) && readFileSync(srt, 'utf8').includes('-->')), path.basename(srt)],
    ['fast start', boxes.indexOf('moov') > -1 && boxes.indexOf('moov') < boxes.indexOf('mdat'), boxes.join(',')],
    ['integritas (decode penuh)', decode.status === 0 && decode.stderr.length === 0, decode.stderr.toString().slice(0, 300) || 'bersih'],
  ];
  const report = checks.map(([name, ok, value]) => `${ok ? 'PASS' : 'FAIL'}  ${name}: ${value}`).join('\n');
  console.log(report);
  writeFileSync(path.join(path.dirname(file), 'qc-report.txt'), report + '\n');
  if (checks.some(([, ok]) => !ok)) throw new Error('Quality control gagal, lihat daftar FAIL di atas');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const p = loadProject(configPath());
  qc(path.join('output', p.output), p);
}
