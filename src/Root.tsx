import React from 'react';
import { Composition } from 'remotion';
import json from '../projects/default.json';
import { parseProject } from './config/schema';
import { buildTimeline } from './engine/timeline';
import { Video, type VideoProps } from './engine/Video';
import { buildCues } from './subtitles/cues';

const fallback = parseProject(json);

export const Root: React.FC = () => (
  <Composition
    id="Main"
    component={Video}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={buildTimeline(fallback).total}
    defaultProps={{ project: fallback, cues: buildCues(fallback), envelope: [] } as VideoProps}
    calculateMetadata={({ props }) => ({ durationInFrames: buildTimeline(props.project).total })}
  />
);
