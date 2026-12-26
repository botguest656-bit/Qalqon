import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAMERA_PRESETS,
  DEFAULT_ZOOM_DISTANCE,
  MAX_ZOOM_DISTANCE,
  MIN_ZOOM_DISTANCE,
  clampZoomDistance,
  dampValue,
  distanceToZoomPercent,
  isAtZoomLimit,
  resolveCameraPreset,
  stepZoomDistance,
} from './viewer3d';

test('clampZoomDistance enforces strict min/max bounds and guards non-finite input', () => {
  assert.equal(clampZoomDistance(0.2), MIN_ZOOM_DISTANCE);
  assert.equal(clampZoomDistance(99), MAX_ZOOM_DISTANCE);
  assert.equal(clampZoomDistance(3.5), 3.5);
  assert.equal(clampZoomDistance(Number.NaN), DEFAULT_ZOOM_DISTANCE);
  assert.equal(clampZoomDistance(Number.POSITIVE_INFINITY), DEFAULT_ZOOM_DISTANCE);
});

test('stepZoomDistance moves smoothly and stops at bounds', () => {
  const zoomedIn = stepZoomDistance(DEFAULT_ZOOM_DISTANCE, 'in');
  assert.ok(zoomedIn < DEFAULT_ZOOM_DISTANCE && zoomedIn >= MIN_ZOOM_DISTANCE);

  const zoomedOut = stepZoomDistance(DEFAULT_ZOOM_DISTANCE, 'out');
  assert.ok(zoomedOut > DEFAULT_ZOOM_DISTANCE && zoomedOut <= MAX_ZOOM_DISTANCE);

  assert.equal(stepZoomDistance(MIN_ZOOM_DISTANCE, 'in'), MIN_ZOOM_DISTANCE);
  assert.equal(stepZoomDistance(MAX_ZOOM_DISTANCE, 'out'), MAX_ZOOM_DISTANCE);
});

test('distanceToZoomPercent maps default to 100%, min to 200%, max to 50%', () => {
  assert.equal(distanceToZoomPercent(DEFAULT_ZOOM_DISTANCE), 100);
  assert.equal(distanceToZoomPercent(MIN_ZOOM_DISTANCE), 200);
  assert.equal(distanceToZoomPercent(MAX_ZOOM_DISTANCE), 50);
  assert.equal(distanceToZoomPercent(0.1), 200);
  assert.equal(distanceToZoomPercent(50), 50);
});

test('isAtZoomLimit flags closest and farthest boundaries accurately', () => {
  assert.deepEqual(isAtZoomLimit(MIN_ZOOM_DISTANCE), { atMin: true, atMax: false });
  assert.deepEqual(isAtZoomLimit(MAX_ZOOM_DISTANCE), { atMin: false, atMax: true });
  assert.deepEqual(isAtZoomLimit(DEFAULT_ZOOM_DISTANCE), { atMin: false, atMax: false });
});

test('CAMERA_PRESETS stay within valid zoom bounds and resolve safely', () => {
  assert.equal(CAMERA_PRESETS.length, 4);
  for (const preset of CAMERA_PRESETS) {
    const [x, y, z] = preset.position;
    const dist = Math.hypot(x, y, z);
    assert.ok(dist >= MIN_ZOOM_DISTANCE && dist <= MAX_ZOOM_DISTANCE, `${preset.id} dist=${dist}`);
    assert.equal(resolveCameraPreset(preset.id).id, preset.id);
  }
});

test('dampValue converges monotonically without overshoot', () => {
  let current = 0;
  const target = 10;
  for (let i = 0; i < 60; i += 1) {
    const next = dampValue(current, target, 7.5, 1 / 60);
    assert.ok(next >= current && next <= target);
    current = next;
  }
  assert.ok(Math.abs(current - target) < 0.05);
});
