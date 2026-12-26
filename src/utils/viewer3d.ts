export type CameraPresetId = 'iso' | 'front' | 'side' | 'top';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  ariaLabel: string;
  position: readonly [number, number, number];
}

export const MIN_ZOOM_DISTANCE = 2.35;
export const MAX_ZOOM_DISTANCE = 6.2;
export const DEFAULT_ZOOM_DISTANCE = 3.9;
export const ZOOM_STEP_FACTOR = 0.84;
export const CAMERA_DAMP_LAMBDA = 7.5;
export const CAMERA_SETTLE_EPSILON = 0.015;
export const CAMERA_TARGET_Y = 0.05;

/**
 * Quick camera angle presets normalized around (0, CAMERA_TARGET_Y, 0) at exact
 * DEFAULT_ZOOM_DISTANCE so switching angles preserves visual framing and 100% zoom.
 */
export const CAMERA_PRESETS: readonly CameraPreset[] = [
  {
    id: 'iso',
    label: '3/4',
    ariaLabel: 'Uch chorak (izometrik) koʻrinish',
    position: [1.62, 1.15, 3.37],
  },
  {
    id: 'front',
    label: 'Old',
    ariaLabel: 'Old tomondan koʻrinish',
    position: [0, 0.14, 3.9],
  },
  {
    id: 'side',
    label: 'Yon',
    ariaLabel: 'Yon tomondan koʻrinish',
    position: [3.89, 0.34, 0.0],
  },
  {
    id: 'top',
    label: 'Ust',
    ariaLabel: 'Yuqoridan koʻrinish',
    position: [0, 3.81, 1.0],
  },
] as const;

export function resolveCameraPreset(id: CameraPresetId): CameraPreset {
  return CAMERA_PRESETS.find((p) => p.id === id) ?? CAMERA_PRESETS[0];
}

export function clampZoomDistance(distance: number): number {
  if (!Number.isFinite(distance)) return DEFAULT_ZOOM_DISTANCE;
  return Math.min(MAX_ZOOM_DISTANCE, Math.max(MIN_ZOOM_DISTANCE, distance));
}

export function stepZoomDistance(currentDistance: number, direction: 'in' | 'out'): number {
  const safeCurrent = clampZoomDistance(currentDistance);
  const next = direction === 'in' ? safeCurrent * ZOOM_STEP_FACTOR : safeCurrent / ZOOM_STEP_FACTOR;
  return clampZoomDistance(next);
}

/**
 * Maps camera distance linearly to an intuitive zoom percentage:
 * MAX_ZOOM_DISTANCE -> 50%, DEFAULT_ZOOM_DISTANCE -> ~100%, MIN_ZOOM_DISTANCE -> 200%.
 */
export function distanceToZoomPercent(distance: number): number {
  const clamped = clampZoomDistance(distance);
  if (clamped >= DEFAULT_ZOOM_DISTANCE) {
    const t = (clamped - DEFAULT_ZOOM_DISTANCE) / (MAX_ZOOM_DISTANCE - DEFAULT_ZOOM_DISTANCE);
    return Math.round(100 - t * 50);
  }
  const t = (DEFAULT_ZOOM_DISTANCE - clamped) / (DEFAULT_ZOOM_DISTANCE - MIN_ZOOM_DISTANCE);
  return Math.round(100 + t * 100);
}

export function isAtZoomLimit(distance: number): { atMin: boolean; atMax: boolean } {
  const clamped = clampZoomDistance(distance);
  return {
    atMin: clamped <= MIN_ZOOM_DISTANCE + 0.02,
    atMax: clamped >= MAX_ZOOM_DISTANCE - 0.02,
  };
}

export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = Math.max(0, Math.min(dt, 0.1));
  const factor = 1 - Math.exp(-lambda * safeDt);
  return current + (target - current) * factor;
}
