const clamp = value => Math.min(1, Math.max(0, value));

export function getFlowOrigin(width, band, seed, depth) {
  return {
    x: width * (0.04 + seed * 0.92),
    y: band * (0.08 + ((depth - 0.45) / 0.9) * 0.8),
  };
}

export function getFlowProgress(progress, seed) {
  const travel = clamp((progress - seed * 0.08) / (0.88 + seed * 0.04));
  return 1 - Math.pow(1 - travel, 1.15);
}

export function getFlowPosition(particle, progress, bend) {
  const arc = Math.sin(Math.PI * progress);
  const direction = Math.cos(particle.seed * Math.PI * 2);
  return {
    x: particle.startX + (particle.targetX - particle.startX) * progress + bend * direction * arc,
    y: particle.startY + (particle.targetY - particle.startY) * progress + bend * 0.3 * direction * arc,
  };
}

export function getFlowOpacity(progress, lead) {
  const revealStart = 0.66;
  return lead ? 0.72 + progress * 0.28 : Math.pow(clamp((progress - revealStart) / (1 - revealStart)), 1.65);
}

export function getTunnelEntryPosition(glyph, target, progress) {
  return {
    x: glyph.x * (1 - progress) + target.x * progress,
    y: glyph.y * (1 - progress) + target.y * progress,
  };
}

export function getTunnelParticleProgress(handoff) {
  return {
    align: clamp(handoff),
    stretch: clamp((handoff - 0.2) / 0.8),
  };
}

export function getTunnelTransit(start, travel, speed = 1) {
  const radius = Math.max(0, start - clamp(travel * (speed + (1 - speed) * travel)));
  return { radius, opacity: radius > 0 ? clamp(radius / Math.min(start, 0.12)) : 0 };
}
