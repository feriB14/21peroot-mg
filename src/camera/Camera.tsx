import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import type { Scene } from '../config/schema';

const Cam = createContext({ x: 0, y: 0, zoom: 1 });

/** Pan/zoom/tracking deterministik + drift genggam halus. */
export const Camera: React.FC<{ camera: Scene['camera']; length: number; children: React.ReactNode }> = ({ camera, length, children }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, length], [0, 1], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) });
  const mix = (a: number, b: number) => a + (b - a) * t;
  const pose = {
    x: mix(camera.from.x, camera.to.x) + Math.sin(f / 47) * 5,
    y: mix(camera.from.y, camera.to.y) + Math.cos(f / 61) * 5,
    zoom: mix(camera.from.zoom, camera.to.zoom),
  };
  return <Cam.Provider value={pose}>{children}</Cam.Provider>;
};

/** depth 0 = jauh (hampir diam), 1 = bidang fokus, >1 = latar depan. */
export const Layer: React.FC<{ depth: number; children: React.ReactNode }> = ({ depth, children }) => {
  const c = useContext(Cam);
  const zoom = 1 + (c.zoom - 1) * depth;
  return (
    <AbsoluteFill style={{ transform: `translate(${-c.x * depth}px, ${-c.y * depth}px) scale(${zoom})` }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ overflow: 'visible' }}>{children}</svg>
    </AbsoluteFill>
  );
};
