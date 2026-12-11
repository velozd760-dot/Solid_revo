import { evalAt } from '../math/calculusEngine';

export function findCurveCrossings(fSamples, gSamples, f, g) {
  const crossings = [];
  let previous;
  for (let index = 0; index < fSamples.length; index++) {
    const current = fSamples[index];
    const other = gSamples[index];
    if (!current.isValid || !other?.isValid) {
      previous = undefined;
      continue;
    }
    const difference = current.y - other.y;
    if (difference === 0) continue;
    if (previous && Math.sign(previous.difference) !== Math.sign(difference)) {
      let left = previous.x;
      let right = current.x;
      // A discontinuity can change sign without an intersection.
      for (let step = 0; step < 24; step++) {
        const middle = (left + right) / 2;
        const delta = evalAt(f, middle) - evalAt(g, middle);
        if (!Number.isFinite(delta)) break;
        if (delta === 0) {
          left = right = middle;
          break;
        }
        if (Math.sign(delta) === Math.sign(previous.difference)) left = middle;
        else right = middle;
      }
      const x = (left + right) / 2;
      const y = evalAt(f, x);
      const otherY = evalAt(g, x);
      if (Math.abs(y - otherY) <= 1e-6 * Math.max(1, Math.abs(y), Math.abs(otherY))) {
        crossings.push({ x, y });
      }
    }
    previous = { x: current.x, difference };
  }
  return crossings;
}

const PILL_HEIGHT = 17;
const GAP = 3;

export function drawPlotBadges(ctx, badges, bounds) {
  if (bounds.bottom - bounds.top < PILL_HEIGHT) return;
  const occupied = [];
  ctx.save();
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  for (const { text, color, x, y, side = 'center', leader = false } of badges) {
    const width = Math.ceil(ctx.measureText(text).width) + 12;
    if (width > bounds.right - bounds.left) continue;
    const preferredX = side === 'left' ? x - width - 8 : side === 'right' ? x + 8 : x - width / 2;
    const preferredY = y - PILL_HEIGHT / 2;
    const clampedX = Math.min(bounds.right - width, Math.max(bounds.left, preferredX));
    const clampedY = Math.min(bounds.bottom - PILL_HEIGHT, Math.max(bounds.top, preferredY));
    const candidates = [{ left: clampedX, top: clampedY }];
    for (const offset of [20, -20, 40, -40, 60, -60]) {
      candidates.push({ left: clampedX, top: clampedY + offset });
    }

    const isFree = ({ left, top }) =>
      left >= bounds.left && left + width <= bounds.right && top >= bounds.top &&
      top + PILL_HEIGHT <= bounds.bottom &&
      occupied.every((box) => left + width + GAP <= box.left || left >= box.right + GAP ||
        top + PILL_HEIGHT + GAP <= box.top || top >= box.bottom + GAP);

    let position = candidates.find(isFree);
    if (!position) {
      // Keep both labels legible at interval endpoints or on narrow screens.
      const alternatives = occupied.flatMap((box) => [box.left - width - GAP, box.right + GAP]);
      position = alternatives.flatMap((left) => candidates.map(({ top }) => ({ left, top })))
        .find(isFree);
    }
    if (!position) continue;

    const { left, top } = position;
    occupied.push({ left, top, right: left + width, bottom: top + PILL_HEIGHT });
    if (leader) {
      const lineX = Math.min(left + width, Math.max(left, x));
      const lineY = Math.min(top + PILL_HEIGHT, Math.max(top, y));
      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(lineX, lineY);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    ctx.roundRect(left + 0.5, top + 0.5, width - 1, PILL_HEIGHT - 1, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.shadowColor = 'rgba(15, 23, 42, 0.15)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(text, left + 6, top + PILL_HEIGHT / 2);
  }
  ctx.restore();
}
