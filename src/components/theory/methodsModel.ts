export type Method = 'disks' | 'washers' | 'shells';
export type Dimension = 'radius' | 'inner' | 'circumference' | 'height' | 'thickness';

export const start = 0;
export const end = 4;
export const outer = (x: number) => 1 + x / 2;
export const inner = (x: number) => outer(x) / 2;

export const exactVolumes: Record<Method, number> = {
  disks: 52 * Math.PI / 3,
  washers: 13 * Math.PI,
  shells: 112 * Math.PI / 3,
};

export function partition(method: Method, count: number) {
  const dx = (end - start) / count;
  return Array.from({ length: count }, (_, index) => {
    const left = start + index * dx;
    const x = left + dx / 2;
    const radius = outer(x);
    const hole = method === 'washers' ? inner(x) : 0;
    const volume = method === 'shells'
      ? 2 * Math.PI * x * radius * dx
      : Math.PI * (radius ** 2 - hole ** 2) * dx;

    return { left, x, dx, radius, hole, volume };
  });
}

export type Slice = ReturnType<typeof partition>[number];

export function relativeError(approximate: number, exact: number) {
  return Math.abs((exact - approximate) / exact);
}
