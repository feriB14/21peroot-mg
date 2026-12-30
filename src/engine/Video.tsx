import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import type { Project } from '../config/schema';
import { Camera, Layer } from '../camera/Camera';
import { Transition } from '../transitions/Transition';
import { Heading } from '../components/Text';
import { Grade, Particles, Subtitles, Visualizer } from '../components/Overlays';
import { VISUAL_COMPONENTS } from '../scenes';
import type { Cue } from '../subtitles/cues';
import { buildTimeline } from './timeline';

export type VideoProps = { project: Project; cues: Cue[]; envelope: number[] };

export const Video: React.FC<VideoProps> = ({ project, cues, envelope }) => {
  const { slots } = buildTimeline(project);
  const { theme } = project;
  return (
    <AbsoluteFill style={{ backgroundColor: theme.shadow }}>
      {slots.map(({ scene, from, frames, length }, i) => {
        const Visual = VISUAL_COMPONENTS[scene.visual];
        const accent = scene.accent ?? theme.accent;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={length} name={scene.id}>
            <Transition enter={scene.transitionIn} exit={scene.transitionOut} frames={frames} first={i === 0}>
              <AbsoluteFill style={{ background: `linear-gradient(180deg, ${scene.background[0]}, ${scene.background[1]})`, overflow: 'hidden' }}>
                <Camera camera={scene.camera} length={length}>
                  <Visual seed={scene.id} accent={accent} ink={theme.text} shadow={theme.shadow} frames={frames} envelope={envelope} from={from} />
                  <Layer depth={1.6}><Particles seed={scene.id} color={accent} /></Layer>
                </Camera>
                <Grade tint={theme.shadow} />
                <Heading kicker={scene.kicker} title={scene.title.replace('{title}', project.title)} color={theme.text} accent={accent} frames={frames} />
              </AbsoluteFill>
            </Transition>
          </Sequence>
        );
      })}
      {project.subtitles.enabled && <Subtitles cues={cues} color={theme.text} accent={theme.accent} />}
      {project.visualizer && project.audio.enabled && <Visualizer envelope={envelope} color={theme.accent} />}
    </AbsoluteFill>
  );
};
