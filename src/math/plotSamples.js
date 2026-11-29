import { sampleFunction, evalAt } from './calculusEngine';

export function getPlotBounds(safeA, safeB, axis, xAxisRefOffset) {
  const xCandidates = [safeA, safeB, 0, ...(axis === 'y' ? [xAxisRefOffset] : [])];
  const minVal = Math.min(...xCandidates);
  const maxVal = Math.max(...xCandidates);
  const dataSpanX = Math.max(1e-3, maxVal - minVal);
  const padX = dataSpanX * 0.08 + 0.15;
  const minX = minVal - padX;
  const maxX = maxVal + padX;
  const spanX = Math.max(0.5, maxX - minX);
  return { minX, maxX, spanX };
}

export function getRegionSamples(f, g, hasG, safeA, safeB) {
  const fSamples = sampleFunction(f, safeA, safeB, 241);
  const gSamples = hasG
    ? sampleFunction(g, safeA, safeB, 241)
    : fSamples.map((p) => ({ x: p.x, y: 0, isValid: true }));

  let baseMinY = 0;
  let baseMaxY = 0;
  const includeY = (val) => {
    if (Number.isFinite(val) && Math.abs(val) < 1e6) {
      if (val < baseMinY) baseMinY = val;
      if (val > baseMaxY) baseMaxY = val;
    }
  };

  for (const p of fSamples) {
    if (p.isValid) includeY(p.y);
  }
  for (const p of gSamples) {
    if (p.isValid) includeY(p.y);
  }
  for (const xEnd of [safeA, safeB]) {
    includeY(evalAt(f, xEnd));
    if (hasG) {
      includeY(evalAt(g, xEnd));
    }
  }

  return { fSamples, gSamples, baseMinY, baseMaxY };
}

export function getCurveSamples(f, g, hasG, xBounds) {
  const fCurveSamples = sampleFunction(f, xBounds.minX, xBounds.maxX, 260);
  const gCurveSamples = hasG ? sampleFunction(g, xBounds.minX, xBounds.maxX, 260) : [];
  return { fCurveSamples, gCurveSamples };
}
