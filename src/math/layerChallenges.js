import { partition, relativeError, outer, inner, exactVolumes, end } from '../components/theory/methodsModel.ts';

export const sampling = { Izquierda: 0, 'Punto medio': .5, Derecha: 1 };
const curved = x => 1 + x ** 2 / 8;

// All profiles revolve around y = 0 on [0,4]. Exact volumes integrate π(R² − r²).
export const levels = [
  { title: 'Radio creciente', tex: 'R=1+x/2', outer, exact: exactVolumes.disks, budget: 6, target: 2 },
  { title: 'Radio decreciente', tex: 'R=3-x/2', outer: x => 3 - x / 2, exact: exactVolumes.disks, budget: 7, target: .6 },
  { title: 'Perfil convexo', tex: 'R=1+x^2/8', outer: curved, exact: 188 * Math.PI / 15, budget: 9, target: 1 },
  { title: 'Perfil cóncavo', tex: 'R=1+\\sqrt{x}', outer: x => 1 + Math.sqrt(x), exact: 68 * Math.PI / 3, budget: 9, target: .25 },
  { title: 'Interior cónico', tex: 'R=1+x/2,\\quad r=R/2', outer, inner, exact: exactVolumes.washers, budget: 7, target: .2 },
  { title: 'Pared curva', tex: 'R=1+x^2/8,\\quad r=1/2+x/4', outer: curved, inner, exact: 41 * Math.PI / 5, budget: 10, target: 1 },
];

export function evaluateLayers(level, count, sample) {
  const slices = partition(level.inner ? 'washers' : 'disks', count).map(slice => {
    if (level.outer === outer && sampling[sample] === .5) return slice;
    const x = Math.min(end, slice.left + sampling[sample] * slice.dx);
    const radius = level.outer(x);
    const hole = level.inner?.(x) ?? 0;
    return { ...slice, x, radius, hole, volume: Math.PI * (radius ** 2 - hole ** 2) * slice.dx };
  });
  const volume = slices.reduce((sum, slice) => sum + slice.volume, 0);
  const error = 100 * relativeError(volume, level.exact);
  return { slices, volume, error, sample, count, success: count <= level.budget && error <= level.target };
}
