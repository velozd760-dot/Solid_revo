/**
 * Geometry Generator for Solids of Revolution (Three.js)
 *
 * Toda la geometría se obtiene girando polilíneas del plano (x, y) alrededor del eje:
 *   axis = 'x' → eje horizontal y = k :  (x, y) → (x, k + r·cosθ, r·sinθ),  r = y − k
 *   axis = 'y' → eje vertical   x = c :  (x, y) → (c + r·cosθ, y, r·sinθ),  r = x − c
 *
 * Con la región acotada por f(x) y g(x) en [a, b], su frontera son 4 polilíneas
 * (curva f, curva g, segmento izquierdo x = a y segmento derecho x = b). Al girarlas
 * se obtiene el sólido con hueco interior (arandelas) o las paredes de las capas, de modo
 * que el sólido completo y el elemento diferencial comparten exactamente la misma
 * parametrización (R(x) exterior, r(x) interior).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { evalAt, sectionAt } from './calculusEngine';

const TWO_PI = Math.PI * 2;

/** Gira un punto del plano (x, y) un ángulo theta alrededor del eje. */
export function rotatePoint(x, y, axis, offset, theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  if (axis === 'x') {
    const r = y - offset;
    return [x, offset + r * c, r * s];
  }
  const r = x - offset;
  return [offset + r * c, y, r * s];
}

const radiusOf = (p, axis, offset) => (axis === 'x' ? p.y - offset : p.x - offset);

function fillSweepTables(angle, cosTable, sinTable) {
  const sweep = Math.max(0.001, Math.min(TWO_PI, angle));
  const thetaSegments = cosTable.length - 1;
  for (let j = 0; j <= thetaSegments; j++) {
    const theta = (j / thetaSegments) * sweep;
    cosTable[j] = Math.cos(theta);
    sinTable[j] = Math.sin(theta);
  }
}

function writeRevolvedPositions(points, axis, axisOffset, cosTable, sinTable, positions, posPtr = 0) {
  const isHorizontal = axis === 'x';
  const ptCount = points.length;
  const thetaSegments = cosTable.length - 1;
  if (isHorizontal) {
    for (let i = 0; i < ptCount; i++) {
      const px = points[i].x;
      const r = points[i].y - axisOffset;
      for (let j = 0; j <= thetaSegments; j++) {
        positions[posPtr++] = px;
        positions[posPtr++] = axisOffset + r * cosTable[j];
        positions[posPtr++] = r * sinTable[j];
      }
    }
  } else {
    for (let i = 0; i < ptCount; i++) {
      const py = points[i].y;
      const r = points[i].x - axisOffset;
      for (let j = 0; j <= thetaSegments; j++) {
        positions[posPtr++] = axisOffset + r * cosTable[j];
        positions[posPtr++] = py;
        positions[posPtr++] = r * sinTable[j];
      }
    }
  }
  return posPtr;
}

/**
 * Superficie de revolución de una polilínea.
 * Preasigna TypedArrays (`Float32Array` y `Uint16Array`/`Uint32Array`) y tablas
 * trigonométricas de θ para eliminar miles de asignaciones por cuadro.
 * @param {{x:number,y:number}[]} points
 * @returns {THREE.BufferGeometry|null}
 */
export function createRevolvedPolyline({
  points,
  axis,
  axisOffset,
  angle = TWO_PI,
  thetaSegments = 64,
}) {
  if (!points || points.length < 2) return null;

  // Descarta curvas degeneradas (colapsadas sobre el eje o de longitud nula)
  let maxR = 0;
  for (let i = 0; i < points.length; i++) {
    const r = Math.abs(radiusOf(points[i], axis, axisOffset));
    if (r > maxR) maxR = r;
  }
  const first = points[0];
  const last = points[points.length - 1];
  const spanSq = (first.x - last.x) ** 2 + (first.y - last.y) ** 2;
  const isLine = points.length === 2;
  if (maxR < 1e-9 || (isLine && spanSq < 1e-18)) return null;

  const ptCount = points.length;
  const stride = thetaSegments + 1;
  const vertexCount = ptCount * stride;
  const cosTable = new Float64Array(stride);
  const sinTable = new Float64Array(stride);
  const positions = new Float32Array(vertexCount * 3);
  fillSweepTables(angle, cosTable, sinTable);
  writeRevolvedPositions(points, axis, axisOffset, cosTable, sinTable, positions);

  const quadCount = (ptCount - 1) * thetaSegments;
  const indices =
    vertexCount > 65535 ? new Uint32Array(quadCount * 6) : new Uint16Array(quadCount * 6);
  let idxPtr = 0;
  for (let i = 0; i < ptCount - 1; i++) {
    const row0 = i * stride;
    const row1 = (i + 1) * stride;
    for (let j = 0; j < thetaSegments; j++) {
      const p1 = row0 + j;
      const p2 = p1 + 1;
      const p3 = row1 + j;
      const p4 = p3 + 1;
      indices[idxPtr++] = p1;
      indices[idxPtr++] = p2;
      indices[idxPtr++] = p3;
      indices[idxPtr++] = p2;
      indices[idxPtr++] = p4;
      indices[idxPtr++] = p3;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  return geometry;
}

/** Muestrea una curva y = fn(x); los puntos fuera de dominio heredan el valor previo. */
const curveCache = new WeakMap();
function sampleCurve(fn, a, b, segments) {
  let cached = curveCache.get(fn);
  if (!cached || cached.a !== a || cached.b !== b) {
    cached = { a, b, grids: new Map() };
    if (typeof fn === 'function') curveCache.set(fn, cached);
  }
  if (cached.grids.has(segments)) return cached.grids.get(segments);
  const pts = [];
  let prev = 0;
  for (let i = 0; i <= segments; i++) {
    const x = a + ((b - a) * i) / segments;
    const y = evalAt(fn, x);
    prev = Number.isNaN(y) ? prev : y;
    pts.push({ x, y: prev });
  }
  cached.grids.set(segments, pts);
  return pts;
}

const mergeOrNull = (geoms) => {
  const valid = geoms.filter(Boolean);
  if (valid.length === 0) return null;
  if (valid.length === 1) return valid[0];
  const merged = mergeGeometries(valid, false);
  // Libera los buffers temporales ya copiados en la geometría fusionada
  for (let i = 0; i < valid.length; i++) {
    valid[i].dispose();
  }
  return merged;
};

/**
 * Sólido de revolución completo de la región entre g(x) y f(x) (g = 0 si no hay 2ª curva).
 * @returns {THREE.BufferGeometry|null}
 */
export function createSolidGeometry({ angle = TWO_PI, ...profile }) {
  return buildSolidSweep(profile, angle).geometry;
}

export function createSolidSweep(profile) {
  const sweep = buildSolidSweep(profile, TWO_PI);
  if (!sweep.geometry) return sweep;

  const { geometry } = sweep;
  geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
  geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  return sweep;
}

function buildSolidSweep({ f, g, a, b, axis, axisOffset, xSegments = 64, thetaSegments = 72 }, initialAngle) {
  const fCurve = sampleCurve(f, a, b, xSegments);
  const gCurve = sampleCurve(g, a, b, xSegments);
  const left = [{ x: a, y: gCurve[0].y }, { x: a, y: fCurve[0].y }];
  const right = [{ x: b, y: gCurve[xSegments].y }, { x: b, y: fCurve[xSegments].y }];
  const profiles = [];
  const geometries = [];

  for (const points of [fCurve, gCurve, left, right]) {
    const geometry = createRevolvedPolyline({ points, axis, axisOffset, angle: initialAngle, thetaSegments });
    if (geometry) {
      profiles.push(points);
      geometries.push(geometry);
    }
  }

  const geometry = mergeOrNull(geometries);
  const cosTable = new Float64Array(thetaSegments + 1);
  const sinTable = new Float64Array(thetaSegments + 1);
  let lastAngle = initialAngle;

  return {
    geometry,
    update(angle) {
      if (!geometry || angle === lastAngle) return;
      lastAngle = angle;
      fillSweepTables(angle, cosTable, sinTable);
      const position = geometry.attributes.position;
      let offset = 0;
      for (const points of profiles) {
        offset = writeRevolvedPositions(points, axis, axisOffset, cosTable, sinTable, position.array, offset);
      }
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.boundingSphere = null;
      geometry.boundingBox = null;
    },
  };
}

/**
 * Caras planas de la sección en θ = 0 y θ = ángulo (solo si el giro es parcial)
 * para que el sólido parcial se vea "cerrado".
 */
export function createSweepCaps({ angle, ...profile }) {
  if (angle >= TWO_PI - 0.02) return null;
  const caps = createSweepCapGeometry(profile);
  caps.update(angle);
  return caps.geometry;
}

export function createSweepCapGeometry({ f, g, a, b, axis, axisOffset, xSegments = 48 }) {
  const fCurve = sampleCurve(f, a, b, xSegments);
  const gCurve = sampleCurve(g, a, b, xSegments);
  const points = fCurve.flatMap((point, index) => [gCurve[index], point]);
  const faceVertexCount = points.length;
  const vertexCount = faceVertexCount * 2;
  const indices =
    vertexCount > 65535 ? new Uint32Array(xSegments * 12) : new Uint16Array(xSegments * 12);

  let idxPtr = 0;
  for (let face = 0; face < 2; face++) {
    for (let i = 0; i < xSegments; i++) {
      const p1 = face * faceVertexCount + i * 2;
      indices[idxPtr++] = p1;
      indices[idxPtr++] = p1 + 1;
      indices[idxPtr++] = p1 + 2;
      indices[idxPtr++] = p1 + 1;
      indices[idxPtr++] = p1 + 3;
      indices[idxPtr++] = p1 + 2;
    }
  }

  const positions = new Float32Array(vertexCount * 3);
  const position = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  const normal = new THREE.BufferAttribute(new Float32Array(positions.length), 3).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('normal', normal);
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  writeRevolvedPositions(points, axis, axisOffset, [1], [0], positions);

  const cos = [1];
  const sin = [0];
  let lastAngle;
  return {
    geometry,
    update(angle) {
      if (angle === lastAngle || angle >= TWO_PI - 0.02) return;
      lastAngle = angle;
      const endAngle = Math.max(0.001, angle);
      cos[0] = Math.cos(endAngle);
      sin[0] = Math.sin(endAngle);
      writeRevolvedPositions(points, axis, axisOffset, cos, sin, positions, faceVertexCount * 3);
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.boundingSphere = null;
      geometry.boundingBox = null;
    },
  };
}

/**
 * Elemento diferencial: rectángulo [xc − dx/2, xc + dx/2] × [lo(xSample), hi(xSample)] girado.
 *  - eje horizontal → arandela (disco con hueco) delgada de espesor dx
 *  - eje vertical   → capa cilíndrica hueca de espesor dx
 * `radialExpand` aplica un micro-offset geométrico opcional para evitar z-fighting.
 */
export function createElementGeometry({
  f,
  g,
  xc,
  xSample = xc,
  dx,
  axis,
  axisOffset,
  angle = TWO_PI,
  thetaSegments = 56,
  radialExpand = 0,
}) {
  const s = sectionAt({ f, g, x: xSample, axis, axisOffset });
  if (!s.valid) return null;

  const eps = radialExpand || 0;
  const x0 = xc - dx / 2 - eps * 0.2;
  const x1 = xc + dx / 2 + eps * 0.2;
  const lo = s.lo - eps;
  const hi = s.hi + eps;

  const edges = [
    [{ x: x0, y: lo }, { x: x1, y: lo }],
    [{ x: x0, y: hi }, { x: x1, y: hi }],
    [{ x: x0, y: lo }, { x: x0, y: hi }],
    [{ x: x1, y: lo }, { x: x1, y: hi }],
  ];

  return mergeOrNull(
    edges.map((points) =>
      createRevolvedPolyline({ points, axis, axisOffset, angle, thetaSegments })
    )
  );
}

// Los extremos muestreados dependen de la curva y el intervalo, no del eje.
const extremaCache = new WeakMap();
function curveExtrema(fn, a, b, samples) {
  const cached = extremaCache.get(fn);
  if (cached && cached.a === a && cached.b === b && cached.samples === samples) return cached;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i <= samples; i++) {
    const y = evalAt(fn, a + (b - a) * i / samples);
    if (Number.isFinite(y)) {
      min = Math.min(min, y);
      max = Math.max(max, y);
    }
  }
  const result = { a, b, samples, min, max };
  if (typeof fn === 'function') extremaCache.set(fn, result);
  return result;
}

/**
 * Caja envolvente aproximada del sólido completo (para centrar y escalar la cámara).
 */
export function computeSolidBounds({ f, g, a, b, axis, axisOffset, samples = 120 }) {
  const fRange = curveExtrema(f, a, b, samples);
  const gRange = curveExtrema(g, a, b, samples);
  let minY = Math.min(fRange.min, gRange.min);
  let maxY = Math.max(fRange.max, gRange.max);
  let maxR = axis === 'x' && Number.isFinite(minY)
    ? Math.max(Math.abs(minY - axisOffset), Math.abs(maxY - axisOffset))
    : 0;

  if (!Number.isFinite(minY)) {
    minY = -1;
    maxY = 1;
  }

  if (axis === 'x') {
    maxR = Math.max(maxR, 1e-3);
    return {
      center: [(a + b) / 2, axisOffset, 0],
      size: [b - a, 2 * maxR, 2 * maxR],
    };
  }

  // Eje vertical: el radio máximo viene de |x − c| en los extremos del intervalo
  maxR = Math.max(maxR, Math.abs(a - axisOffset), Math.abs(b - axisOffset), 1e-3);
  return {
    center: [axisOffset, (minY + maxY) / 2, 0],
    size: [2 * maxR, Math.max(maxY - minY, 1e-3), 2 * maxR],
  };
}
