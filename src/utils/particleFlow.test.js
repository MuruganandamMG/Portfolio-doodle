import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getFlowOpacity, getFlowOrigin, getFlowPosition, getFlowProgress, getTunnelEntryPosition, getTunnelParticleProgress, getTunnelTransit } from './particleFlow.js';

test('the first particles originate inside the hero band and descend at each scroll step', () => {
  const seed = 0.4;
  const band = 140;
  const origin = getFlowOrigin(1100, band, seed, 1.12);
  const destination = 450;
  const frames = [0, 0.1, 0.5, 1].map(progress => {
    return origin.y + (destination - origin.y) * getFlowProgress(progress, seed);
  });

  assert.ok(origin.x > 0 && origin.x < 1100);
  assert.ok(frames[0] > 0 && frames[0] < band);
  assert.ok(frames[1] > frames[0] && frames[1] < band);
  assert.ok(frames[2] > band && frames[2] < destination);
  assert.equal(frames[3], destination);
  assert.equal(getFlowProgress(1, 0.999), 1);
});

test('aligned particles travel down their fiber and disappear only at the throat', () => {
  const start = getTunnelTransit(0.88, 0);
  const middle = getTunnelTransit(0.88, 0.32);
  const end = getTunnelTransit(0.88, 1);
  const inner = getTunnelTransit(0.31, 0.32);

  assert.deepEqual(start, { radius: 0.88, opacity: 1 });
  assert.ok(middle.radius > 0.45 && middle.radius < 0.59);
  assert.equal(middle.opacity, 1);
  assert.deepEqual(inner, { radius: 0, opacity: 0 });
  assert.equal(getTunnelTransit(0.8, 0.5, 1.16).radius < getTunnelTransit(0.8, 0.5, 0.84).radius, true);
  assert.deepEqual(getTunnelTransit(0.98, 1, 0.84), { radius: 0, opacity: 0 });
  assert.deepEqual(end, { radius: 0, opacity: 0 });
});

test('incoming dots curve in opposite directions and still land exactly on the letters', () => {
  const path = { startX: 200, startY: 50, targetX: 500, targetY: 450, seed: 0 };
  assert.deepEqual(getFlowPosition(path, 0, 150), { x: 200, y: 50 });
  assert.deepEqual(getFlowPosition(path, 1, 150), { x: 500, y: 450 });
  assert.ok(getFlowPosition(path, 0.25, 150).x > 335);
  assert.ok(getFlowPosition({ ...path, seed: 0.5 }, 0.25, 150).x < 230);
});

test('only the lead particles are visible before the wordmark starts to form', () => {
  assert.ok(getFlowOpacity(0, true) > 0.5);
  assert.equal(getFlowOpacity(0.65, false), 0);
  assert.ok(getFlowOpacity(0.9, false) > 0 && getFlowOpacity(0.9, false) < 1);
  assert.equal(getFlowOpacity(1, true), 1);
  assert.equal(getFlowOpacity(1, false), 1);
});

test('a glyph particle lands at the sampled point on its tunnel fiber', () => {
  const glyph = { x: 82, y: 46 };
  const target = { x: 72, y: 65 };

  assert.deepEqual(getTunnelEntryPosition(glyph, target, 0), glyph);
  const halfway = getTunnelEntryPosition(glyph, target, 0.5);
  assert.ok(halfway.x > target.x && halfway.x < glyph.x);
  assert.ok(halfway.y > glyph.y && halfway.y < target.y);
  assert.deepEqual(getTunnelEntryPosition(glyph, target, 1), target);
  assert.deepEqual(getTunnelParticleProgress(0), { align: 0, stretch: 0 });
  const joining = getTunnelParticleProgress(0.8);
  assert.ok(joining.align > 0.7 && joining.stretch > 0.7);
  assert.deepEqual(getTunnelParticleProgress(1), { align: 1, stretch: 1 });
});
