// u runs from 0 to 2. In vertical-axis exercises swap the two coordinates.
export const challenges = [
  {
    title: 'Del triángulo al cono', region: '0\\le y\\le x,\\quad 0\\le x\\le 2',
    axis: 0, low: 0, high: x => x, slice: [1, 1, 2],
    radii: ['2', 'x', 'x+1'], outer: 'x',
    hint: 'La distancia desde y = 0 hasta y = x es x.',
    result: 'Cada disco tiene área πx². El volumen del cono es 8π/3.',
  },
  {
    title: 'Giro vertical', vertical: true, region: '0\\le x\\le y+1,\\quad 0\\le y\\le 2',
    axis: 0, low: 0, high: y => y + 1, slice: [1.5, .5, 2],
    radii: ['y', '2', 'y+1'], outer: 'y+1',
    hint: 'Mide horizontalmente desde x = 0 hasta x = y + 1.',
    result: 'Los discos horizontales tienen espesor dy. El volumen es 26π/3.',
  },
  {
    title: 'Centro hueco', region: '1\\le y\\le x+1,\\quad 0\\le x\\le 2',
    axis: 0, low: 1, high: x => x + 1, slice: [2, 1, 2],
    radii: ['x+1', 'x', '2'], outer: 'x+1', inner: '1',
    hint: 'Los radios se miden desde y = 0 hasta y = x + 1 e y = 1.',
    result: 'Restar el cilindro interior elimina 2π del volumen exterior. Quedan 14π/3.',
  },
  {
    title: 'Eje desplazado', region: '1\\le y\\le x+2,\\quad 0\\le x\\le 2',
    axis: -1, low: 1, high: x => x + 2, slice: [2.5, .5, 2],
    radii: ['x+2', 'x+3', 'x+1'], outer: 'x+3', inner: '2',
    hint: 'Resta −1 a cada borde. El superior está en x + 2 y el inferior en 1.',
    result: 'Las distancias al eje son x + 3 y 2. El volumen es 74π/3.',
  },
  {
    title: 'Eje a la derecha', vertical: true, region: '0\\le x\\le y+1,\\quad 0\\le y\\le 2',
    axis: 4, low: 0, high: y => y + 1, slice: [1.5, .5, 2],
    radii: ['y+1', '3-y', '4'], outer: '4', inner: '3-y',
    holes: ['y+1', '3-y', '4-y'],
    hint: 'El borde más lejano es x = 0. El más cercano está a 4 − (y + 1) del eje.',
    result: 'El radio exterior vale 4 y el interior disminuye con y. El volumen es 70π/3.',
  },
  {
    title: 'Dos caminos', region: '0\\le y\\le x^2,\\quad 0\\le x\\le 2',
    axis: 0, low: 0, high: x => x ** 2, slice: [1, 1, 2],
    radii: ['x', 'x^2', '2-x'], outer: 'x^2', dual: true,
    hint: 'El radio del disco llega a y = x². Para casquillos, despeja x = √y y mide hasta x = 2.',
    result: 'Ambos dan 32π/5. Los discos integran x⁴ directamente. Los casquillos requieren despejar x = √y y usar altura 2 − √y.',
  },
];

export function diagnose(task, answer) {
  const shell = answer.method === 'Casquillos';
  if (shell && task.axis === -1) return 'La altura del casquillo cambia de 2 a 4 − y al pasar por y = 2. Para usar una sola integral, corta perpendicularmente al eje.';
  if (shell && !task.dual) return 'En este reto practica cortes perpendiculares al eje. Reserva los casquillos para el reto 6.';
  if (answer.method === 'Disco' && task.inner) return 'El disco incluye el hueco ámbar. Resta el área del círculo interior.';
  if (answer.method === 'Arandela' && !task.inner) return 'La región toca el eje. Usa el caso de radio interior cero, llamado disco.';
  const variable = task.vertical || shell ? 'dy' : 'dx';
  if (answer.variable !== variable) return shell
    ? 'Los casquillos necesitan cortes paralelos al eje horizontal, de espesor dy.'
    : 'Elige un corte perpendicular al eje de giro, de espesor ' + variable + '.';
  if (answer.factor !== (shell ? '2\\pi' : '\\pi')) return shell
    ? 'La circunferencia del casquillo mide 2π por el radio.'
    : 'El área de un círculo es π por el radio al cuadrado.';
  if (answer.lower !== '0' || answer.upper !== (shell ? '4' : '2'))
    return 'Proyecta la región sobre el eje ' + variable[1] + '. Revisa dónde empieza y termina.';
  if (shell) return answer.radius === 'y' && answer.height === '2-\\sqrt y' ? null : task.hint;
  if (answer.outer !== task.outer || (task.inner && answer.inner !== task.inner)) return task.hint;
  return null;
}
