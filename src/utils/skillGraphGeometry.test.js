import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getConstellationConnector, getGraphBranch, getGraphPath, getGraphPulse, getGraphSpoke, getGridSpoke, getSkillRoutes } from './skillGraphGeometry.js';

const points = [{ x: 50, y: 50 }, { x: 56, y: 52 }, { x: 64, y: 50 }];
const target = { x: 84, y: 18 };
const hub = { x: 50, y: 50 };
const spoke = getGraphSpoke(hub, target, points.length);

test('a graph branch starts exactly on the sampled tunnel cable', () => {
  assert.equal(getGraphPath(getGraphBranch(points, spoke, 0)), 'M 50 50 L 56 52 L 64 50');
});

test('the branch tip moves toward the heading ahead of the tunnel end', () => {
  const [{ x: startX, y: startY }, , { x: endX, y: endY }] = getGraphBranch(points, spoke, 0.5);

  assert.equal(startX, 50);
  assert.ok(18 < endY && endY < startY && startY === 50);
  assert.ok(64 < endX && endX < 84);
});

test('the tunnel branch settles into a visible connection from the hub to the category', () => {
  assert.deepEqual(spoke, [hub, { x: 67, y: 34 }, target]);
  assert.equal(getGraphPath(getGraphBranch(points, spoke, 1)), 'M 50 50 L 67 34 L 84 18');
  assert.deepEqual(getGraphSpoke(hub, target, 5)[1], { x: 58.5, y: 45 });
});

test('one pulse follows the branch through a bend', () => {
  const elbow = [{ x: 0, y: 0 }, { x: 0, y: 16 }, { x: 12, y: 16 }];
  assert.equal(getGraphPulse(elbow, 0.625), 'M 0 16 L 3 16');
  assert.equal(getGraphPulse(elbow, 0.5625), 'M 0 14 L 0 16 L 1.5 16');
});

test('grid wires turn through the gaps between skills', () => {
  const origin = { x: 25, y: 12.5 };
  const destination = { x: 25, y: 62.5 };
  const points = getGridSpoke(origin, destination, 2, 4);
  assert.deepEqual(points[0], origin);
  assert.deepEqual(points.at(-1), destination);
  assert.ok(points.some(({ x, y }) => x === 50 && y === 50));
  assert.ok(points.slice(1).every((point, index) => point.x === points[index].x || point.y === points[index].y));

  const lastRow = getGridSpoke(destination, { x: 75, y: 62.5 }, 2, 4);
  assert.equal(Math.max(...lastRow.map(({ y }) => y)), 75);
  const bottomRow = getGridSpoke({ x: 25, y: 87.5 }, { x: 75, y: 87.5 }, 2, 4);
  assert.equal(Math.min(...bottomRow.map(({ y }) => y)), 75);
});

test('a constellation wire curves around an intervening label', () => {
  const source = { left: 20, right: 90, top: 60, bottom: 100 };
  const target = { left: 250, right: 330, top: 60, bottom: 100 };
  const obstruction = { left: 140, right: 200, top: 55, bottom: 110 };
  const wire = getConstellationConnector(source, target, [source, obstruction, target]);
  assert.match(wire.path, /Q (124|216) (39|126)/);
  assert.ok(wire.start.x < obstruction.left && wire.end.x > obstruction.right);
});

test('constellation wires approaching a hub from above and below have separate docks', () => {
  const upper = { left: 20, right: 90, top: 30, bottom: 74 };
  const lower = { left: 20, right: 100, top: 230, bottom: 274 };
  const hub = { left: 350, right: 450, top: 130, bottom: 174 };
  const boxes = [upper, lower, hub];
  const incoming = getConstellationConnector(upper, hub, boxes);
  const returning = getConstellationConnector(lower, hub, boxes);

  assert.equal(incoming.end.x, returning.end.x);
  assert.ok(incoming.end.y < 152 && returning.end.y > 152);
});

test('compact map docks fit between closely spaced rows', () => {
  const source = { left: 8, right: 62, top: 3, bottom: 47 };
  const target = { left: 78, right: 132, top: 53, bottom: 97 };
  const [route] = getSkillRoutes(source, [target], [source, target], 140, 100, 5);
  assert.match(route.path, / Q /);
  assert.ok(route.start.x > source.right);
  assert.ok(route.end.x < target.left);
});

test('skills in the same direction get separated docks and curved paths around nearby labels', () => {
  const hub = { left: 370, right: 435, top: 140, bottom: 184 };
  const neighbors = [
    { left: 30, right: 105, top: 44, bottom: 80 },
    { left: 30, right: 100, top: 135, bottom: 173 },
    { left: 30, right: 110, top: 222, bottom: 267 },
  ];
  const obstacle = { left: 210, right: 280, top: 125, bottom: 190 };
  const boxes = [hub, obstacle, ...neighbors];
  const routes = getSkillRoutes(hub, neighbors, boxes, 480, 310, 10);

  assert.equal(routes.filter(Boolean).length, 3);
  for (const [index, route] of routes.entries()) {
    assert.match(route.path, / Q /);
    assert.ok(route.points.every(({ x, y }) => x < 210 || x > 280 || y < 125 || y > 190));
    for (const other of routes.slice(index + 1)) {
      assert.ok(Math.hypot(route.start.x - other.start.x, route.start.y - other.start.y) >= 8);
      assert.ok(route.points.every(a => other.points.every(b => Math.hypot(a.x - b.x, a.y - b.y) >= 8)));
    }
  }
});
