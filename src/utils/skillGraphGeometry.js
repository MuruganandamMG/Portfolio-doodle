export function getGraphSpoke(hub, port, samples) {
  return Array.from({ length: samples }, (_, index) => {
    if (index === 0) return hub;
    if (index === samples - 1) return port;
    const progress = index / (samples - 1);
    const vertical = progress * progress * (3 - 2 * progress);
    return { x: hub.x + (port.x - hub.x) * progress, y: hub.y + (port.y - hub.y) * vertical };
  });
}

export function getGridSpoke(start, end, columns, rows) {
  const rowHeight = 100 / rows;
  const direction = Math.sign(end.y - start.y);
  const startGutter = start.y + (direction || (start.y + rowHeight > 100 ? -1 : 1)) * rowHeight / 2;
  const endGutter = end.y - direction * rowHeight / 2;
  const laneDirection = Math.sign(start.x - end.x) || (end.x < 50 ? 1 : -1);
  const lane = end.x + laneDirection * 50 / columns;
  const corners = [{ x: start.x, y: startGutter }];

  if (direction && startGutter !== endGutter) {
    corners.push({ x: lane, y: startGutter }, { x: lane, y: endGutter });
  }
  corners.push({ x: end.x, y: direction ? endGutter : startGutter }, end);

  // Sample along the track so the incoming tunnel can bend into its corners.
  return [start, ...corners.flatMap((corner, index) =>
    getGraphSpoke(corners[index - 1] ?? start, corner, 4).slice(1)
  )];
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function crossesBox(a, b, { left, right, top, bottom }) {
  const interval = (start, end, min, max) => {
    if (start === end) return start > min && start < max ? [-Infinity, Infinity] : [Infinity, -Infinity];
    const first = (min - start) / (end - start);
    const last = (max - start) / (end - start);
    return [Math.min(first, last), Math.max(first, last)];
  };
  const [xIn, xOut] = interval(a.x, b.x, left, right);
  const [yIn, yOut] = interval(a.y, b.y, top, bottom);
  return Math.max(0, xIn, yIn) + 1e-8 < Math.min(1, xOut, yOut);
}

const expand = ({ left, right, top, bottom }, amount) => ({
  left: left - amount, right: right + amount, top: top - amount, bottom: bottom + amount,
});

const interpolate = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function drawRoute(route, inside, clear, radius) {
  const start = route[0];
  const end = route.at(-1);
  const points = [start];
  let path = `M ${start.x} ${start.y}`;
  const lineTo = point => {
    points.push(point);
    path += ` L ${point.x} ${point.y}`;
  };
  const curveTo = (from, control, to) => {
    const samples = Array.from({ length: 8 }, (_, index) => {
      const t = (index + 1) / 8;
      return interpolate(interpolate(from, control, t), interpolate(control, to, t), t);
    });
    if (!samples.every((point, index) => inside(point) && clear(samples[index - 1] ?? from, point))) return false;
    if (distance(points.at(-1), from) > 0) lineTo(from);
    points.push(...samples);
    path += ` Q ${control.x} ${control.y} ${to.x} ${to.y}`;
    return true;
  };

  if (route.length === 2 && distance(start, end) > 0) {
    const middle = interpolate(start, end, 0.5);
    const span = distance(start, end);
    const bend = Math.min(span * 0.18, 42) / span;
    for (const scale of [1, -1, 0.35, -0.35, 0.08, -0.08]) {
      const control = { x: middle.x - (end.y - start.y) * bend * scale, y: middle.y + (end.x - start.x) * bend * scale };
      if (curveTo(start, control, end)) return { start, end, path, points };
    }
  }

  for (let index = 1; index < route.length - 1; index++) {
    const corner = route[index];
    const previous = route[index - 1];
    const next = route[index + 1];
    let cut = Math.min(radius, distance(corner, previous) / 2, distance(corner, next) / 2);
    let rounded = false;
    while (cut >= 1 && !rounded) {
      const from = interpolate(corner, previous, cut / distance(corner, previous));
      const to = interpolate(corner, next, cut / distance(corner, next));
      rounded = curveTo(from, corner, to);
      cut /= 2;
    }
    if (!rounded) lineTo(corner);
  }
  lineTo(end);
  return { start, end, path, points };
}

function reserveRoute(points, gap) {
  return points.slice(1).flatMap((end, index) => {
    const start = points[index];
    const length = distance(start, end);
    if (!length) return [];
    const bounds = expand({ left: Math.min(start.x, end.x), right: Math.max(start.x, end.x),
      top: Math.min(start.y, end.y), bottom: Math.max(start.y, end.y) }, gap * Math.SQRT2);
    const x = (end.x - start.x) / length;
    const y = (end.y - start.y) / length;
    const project = point => ({ x: (point.x - start.x) * x + (point.y - start.y) * y,
      y: (point.y - start.y) * x - (point.x - start.x) * y });
    const lane = { left: -gap, right: length + gap, top: -gap, bottom: gap };
    return [(a, b) => crossesBox(a, b, bounds) && crossesBox(project(a), project(b), lane)];
  });
}

export function getConstellationConnector(source, target, boxes, width = Infinity, height = Infinity,
  { clearance = 16, reserved = [], extraDocks = false } = {}) {
  const ports = ({ left, right, top, bottom }, other) => {
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    const dockOffset = delta => Math.max(-8, Math.min(8, delta / 10));
    const x = centerX + dockOffset((other.left + other.right) / 2 - centerX);
    const y = centerY + dockOffset((other.top + other.bottom) / 2 - centerY);
    const docks = [{ x: left, y }, { x: right, y }, { x, y: top }, { x, y: bottom }];
    if (extraDocks) {
      for (const fraction of [0.25, 0.75]) {
        const x = left + (right - left) * fraction;
        const y = top + (bottom - top) * fraction;
        docks.push({ x: left, y }, { x: right, y }, { x, y: top }, { x, y: bottom });
      }
    }
    return docks;
  };
  const inside = ({ x, y }) => x >= 5 && y >= 5 && x <= width - 5 && y <= height - 5;
  const obstacles = boxes.map(box => expand(box, clearance));
  const curveObstacles = boxes.map(box => expand(box, Math.max(1, clearance - 3)));
  const clear = (a, b, blockers) => !blockers.some(box => crossesBox(a, b, box)) && !reserved.some(blocks => blocks(a, b));
  const starts = ports(expand(source, clearance), target).filter(inside);
  const ends = ports(expand(target, clearance), source).filter(inside);
  const corners = obstacles.flatMap(({ left, right, top, bottom }) => [
    { x: left, y: top }, { x: right, y: top }, { x: left, y: bottom }, { x: right, y: bottom },
  ]);
  const remaining = new Set([...starts, ...ends, ...corners.filter(inside)]);
  const costs = new Map(starts.map(point => [point, 0]));
  const previous = new Map();

  // Find the shortest visible route, using the padded corners as possible waypoints.
  while (remaining.size) {
    let current;
    let best = Infinity;
    for (const point of remaining) {
      const cost = costs.get(point) ?? Infinity;
      if (cost < best) {
        current = point;
        best = cost;
      }
    }
    if (!current) return null;
    if (ends.includes(current)) {
      const route = [];
      for (let point = current; point; point = previous.get(point)) route.unshift(point);
      return drawRoute(route, inside, (a, b) => clear(a, b, curveObstacles), clearance * 4);
    }
    remaining.delete(current);
    for (const point of remaining) {
      const cost = best + distance(current, point);
      if (cost >= (costs.get(point) ?? Infinity) || !clear(current, point, obstacles)) continue;
      costs.set(point, cost);
      previous.set(point, current);
    }
  }
  return null;
}

export function getSkillRoutes(hub, neighbors, boxes, width, height, clearance) {
  const center = ({ left, right, top, bottom }) => ({ x: (left + right) / 2, y: (top + bottom) / 2 });
  const origin = center(hub);
  const order = neighbors.map((target, index) => ({ index, span: distance(origin, center(target)) }));
  order.sort((a, b) => a.span - b.span);

  const routeAll = (order, padding) => {
    const reserved = [];
    const routes = neighbors.map(() => null);
    for (const { index } of order) {
      const route = getConstellationConnector(hub, neighbors[index], boxes, width, height,
        { clearance: padding, reserved, extraDocks: true });
      if (!route) continue;
      routes[index] = route;
      reserved.push(...reserveRoute(route.points, clearance >= 8 ? 9 : 5));
    }
    return routes;
  };

  const alternatives = [order, [...order].reverse()];
  let best = neighbors.map(() => null);
  for (const padding of new Set([clearance, Math.max(4, clearance - 4), 4])) {
    for (const direction of alternatives) {
      const routes = routeAll(direction, padding);
      if (routes.every(Boolean)) return routes;
      if (routes.filter(Boolean).length > best.filter(Boolean).length) best = routes;
    }
  }
  return best;
}

export function getGraphBranch(points, targets, release) {
  return points.map(({ x, y }, index) => {
    const position = index / (points.length - 1);
    // The tip leads the handoff while the other end lingers on the cable.
    const blend = release ** (1.8 - position);
    const target = targets[index];
    return { x: x * (1 - blend) + target.x * blend, y: y * (1 - blend) + target.y * blend };
  });
}

export function getGraphPath(points) {
  return points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
}

export function getGraphPulse(points, progress) {
  const start = Math.max(0, progress - 0.125) * (points.length - 1);
  const end = progress * (points.length - 1);
  const pointAt = index => {
    const lower = points[Math.floor(index)];
    const upper = points[Math.ceil(index)];
    const fraction = index % 1;
    return { x: lower.x + (upper.x - lower.x) * fraction, y: lower.y + (upper.y - lower.y) * fraction };
  };
  return getGraphPath([pointAt(start), ...points.slice(Math.floor(start) + 1, Math.ceil(end)), pointAt(end)]);
}
