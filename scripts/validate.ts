import { buildTimeline } from '../src/engine/timeline';
import { configPath, loadProject, narrationFiles } from './lib';

try {
  const p = loadProject(configPath());
  const { total } = buildTimeline(p);
  console.log(`OK: ${p.scenes.length} scene, ${total} frame, ${total / p.fps}s, ${p.width}x${p.height}@${p.fps}`);
  console.log(`Narasi suara: ${Object.keys(narrationFiles(p)).length}/${p.scenes.length} scene`);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
