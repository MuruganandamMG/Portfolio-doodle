import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSkillsProgress } from './skillsScroll.js';

test('the tunnel keeps moving as the skills map dissolves in', () => {
  const starting = getSkillsProgress(-700, 1640, 640, false);
  const blending = getSkillsProgress(-800, 1640, 640, false);
  assert.ok(blending.travel > starting.travel);
  assert.ok(blending.tunnel > 0 && blending.tunnel < starting.tunnel);
  assert.ok(blending.bloom > starting.bloom);
});

test('scroll aligns the title, carries its particles through the tunnel, then reveals the skills', () => {
  const positions = [1000, 700, 0, -170, -395, -490, -595, -705, -780, -910, -1000];
  const frames = positions.map(top => getSkillsProgress(top, 1800, 800, false));

  assert.deepEqual(frames[0], { entrance: 0, title: 0, handoff: 0, travel: 0, tunnel: 0, release: 0, bloom: 0 });
  assert.ok(frames[1].title > 0 && frames[2].title < 0.6);
  assert.deepEqual(frames[3], { entrance: 1, title: 1, handoff: 0, travel: 0, tunnel: 0, release: 0, bloom: 0 });
  assert.ok(frames[4].handoff > 0 && frames[4].tunnel > 0 && frames[4].travel === 0);
  assert.deepEqual(frames[5], { entrance: 1, title: 1, handoff: 1, travel: 0, tunnel: 1, release: 0, bloom: 0 });
  assert.ok(frames[6].travel > 0 && frames[6].bloom === 0 && frames[6].tunnel === 1);
  assert.ok(frames[7].travel > frames[6].travel && frames[7].travel < 1);
  assert.ok(frames[8].release > 0 && frames[8].tunnel > 0 && frames[8].bloom > 0);
  assert.ok(frames[9].release > 0.75 && frames[9].tunnel < 0.25);
  assert.equal(frames[10].bloom, 1);
  assert.deepEqual(positions.toReversed().map(top => getSkillsProgress(top, 1800, 800, false)), frames.toReversed());
});

test('reduced motion and a scene without scroll room show all skills immediately', () => {
  const settled = { entrance: 1, title: 1, handoff: 1, travel: 1, tunnel: 0, release: 1, bloom: 1 };
  assert.deepEqual(getSkillsProgress(1200, 1920, 800, true), settled);
  assert.deepEqual(getSkillsProgress(100, 500, 800, false), settled);
});

test('fractional scroll at the end of the page still settles the graph', () => {
  assert.equal(getSkillsProgress(-599.7, 1400, 800, false).bloom, 1);
});

test('a tall map settles before its first row reaches the middle of the screen', () => {
  const frame = top => getSkillsProgress(top, 2160, 640, false, 1160, 320);
  assert.equal(frame(-130).title, 1);
  assert.equal(frame(-130).handoff, 0);
  assert.equal(frame(-365).tunnel, 1);
  assert.equal(frame(-680).bloom, 1);
});

test('a viewport-sized map can also finish its reveal early', () => {
  assert.equal(getSkillsProgress(-700, 1640, 640, false, 640, 300).bloom, 1);
});

test('a graph shorter than the visible viewport settles at the last scroll position', () => {
  const end = getSkillsProgress(-960, 1660, 700, false, 640);
  assert.equal(end.bloom, 1);
  assert.equal(end.tunnel, 0);
});

test('the fully formed title has time to be read before the tunnel starts', () => {
  const start = getSkillsProgress(-135, 1640, 640, false);
  const end = getSkillsProgress(-325, 1640, 640, false);
  assert.equal(start.title, 1);
  assert.equal(end.title, 1);
  assert.equal(start.handoff, 0);
  assert.equal(end.handoff, 0);
});

test('the tunnel fades out as the skills graph reaches the viewport', () => {
  const handoff = getSkillsProgress(-950, 1640, 640, false);
  const settled = getSkillsProgress(-1000, 1640, 640, false);
  assert.ok(handoff.release > 0.9 && handoff.release < 1);
  assert.ok(handoff.tunnel > 0 && handoff.tunnel < 0.1);
  assert.equal(settled.release, 1);
  assert.equal(settled.tunnel, 0);
});
