const clamp = value => Math.max(0, Math.min(1, value));

const ease = value => {
  const progress = clamp(value);
  return progress * progress * (3 - 2 * progress);
};

export function getSkillsProgress(top, height, viewport, still, graphHeight = viewport, revealLead = 0) {
  const scrollRoom = height - Math.max(graphHeight, viewport);
  if (still || scrollRoom <= 0) return { entrance: 1, title: 1, handoff: 1, travel: 1, tunnel: 0, release: 1, bloom: 1 };
  const animationRoom = scrollRoom - Math.min(revealLead, scrollRoom / 3);
  const progress = top <= 1 - animationRoom ? 1 : -top / animationRoom;
  const entry = clamp(1 - top / viewport);
  const tunnelStart = 0.49;
  const handoff = ease((progress - 0.33) / (tunnelStart - 0.33));
  const graphStart = 0.7;
  const travel = clamp((progress - tunnelStart) / (0.93 - tunnelStart));
  const release = ease((progress - graphStart) / (1 - graphStart));
  const tunnel = ease((handoff - 0.18) / 0.82) * (1 - release);
  return {
    entrance: clamp(entry / 0.8),
    title: clamp(entry ** 2 * 0.4 + Math.max(0, progress) * 4.5),
    handoff,
    travel,
    tunnel,
    release,
    bloom: release,
  };
}
