import { parseBound } from './expressionTools';

/** Interpreta los límites de integración (texto) y los ordena de menor a mayor. */
export function resolveRange(aStr, bStr) {
  const a = parseBound(aStr);
  const b = parseBound(bStr);
  const aOk = Number.isFinite(a);
  const bOk = Number.isFinite(b);

  if (!aOk || !bOk) {
    return { a: 0, b: 1, aStr: '0', bStr: '1', aOk, bOk, ok: false, message: 'Límite no válido. Usa números o expresiones como pi/2.' };
  }
  if (a === b) {
    return { a: 0, b: 1, aStr: '0', bStr: '1', aOk, bOk, ok: false, message: 'Los límites deben ser distintos.' };
  }
  if (a > b) {
    return { a: b, b: a, aStr: bStr, bStr: aStr, aOk, bOk, ok: true, message: 'a > b: se intercambiaron los límites.' };
  }
  return { a, b, aStr, bStr, aOk, bOk, ok: true, message: '' };
}

