const disks = 'Método de Discos';
const washers = 'Método de Arandelas';
const graph = (caption) => ({ svgType: '2d', category: 'Gráfica 2D', caption });
const solid = (caption) => ({ svgType: '3d', category: 'Sólido 3D', caption });
const integral = (tex, caption) => ({ category: 'Fórmula Integral', tex, caption });

// Un mismo perfil matemático produce la región plana y las secciones del sólido.
function problem(groupId, title, method, subtitle, profile, cards) {
  return { groupId, title, method, subtitle, profile, cards };
}

export const extraBatches = [
  [
    problem('cilindro', 'Cilindro macizo', disks, 'Gira y = 2 en [0, 3] alrededor del eje x.',
      { a: 0, b: 3, outer: () => 2 }, [
        graph('Rectángulo de altura 2 y base 3'),
        solid('Cilindro de radio 2 · V = 12π u³'),
      ]),
    problem('tronco', 'Tronco de cono', disks, 'Gira y = 1 + x en [0, 2] alrededor del eje x.',
      { a: 0, b: 2, outer: x => 1 + x }, [
        solid('Tronco de radios 1 y 3'),
        integral(String.raw`V=\pi\int_0^2(1+x)^2\,dx=\tfrac{26\pi}{3}`, 'Discos de radio creciente'),
      ]),
    problem('tubo', 'Tubo cilíndrico', washers, 'Gira la franja entre y = 3 e y = 1 en [0, 2] alrededor del eje x.',
      { a: 0, b: 2, outer: () => 3, inner: () => 1 }, [
        graph('Franja rectangular separada del eje'),
        integral(String.raw`V=\pi\int_0^2(3^2-1^2)\,dx=16\pi`, 'Radio exterior 3 e interior 1'),
      ]),
    problem('hemisferio', 'Hemisferio', disks, 'Gira y = √(4 − x²) en [0, 2] alrededor del eje x.',
      { a: 0, b: 2, outer: x => Math.sqrt(4 - x*x) }, [
        graph('Cuarto de disco de radio 2'),
        integral(String.raw`V=\pi\int_0^2(4-x^2)\,dx=\tfrac{16\pi}{3}`, 'Discos que se estrechan hasta el polo'),
      ]),
  ],
  [
    problem('elipsoide', 'Elipsoide de revolución', disks, 'Gira y = √(1 − x²/9) en [−3, 3] alrededor del eje x.',
      { a: -3, b: 3, outer: x => Math.sqrt(Math.max(0, 1 - x*x/9)) }, [
        graph('Semielipse de semiejes 3 y 1'),
        solid('Elipsoide alargado · V = 4π u³'),
      ]),
    problem('bicono', 'Cono doble', disks, 'Gira y = 2 − |x| en [−2, 2] alrededor del eje x.',
      { a: -2, b: 2, outer: x => 2 - Math.abs(x) }, [
        solid('Dos conos unidos por sus bases'),
        integral(String.raw`V=2\pi\int_0^2(2-x)^2\,dx=\tfrac{16\pi}{3}`, 'Dos mitades simétricas'),
      ]),
    problem('sinusoide', 'Huso sinusoidal', disks, 'Gira y = sen(x) en [0, π] alrededor del eje x.',
      { a: 0, b: Math.PI, outer: Math.sin }, [
        graph('Un arco positivo de seno'),
        integral(String.raw`V=\pi\int_0^\pi\sin^2(x)\,dx=\tfrac{\pi^2}{2}`, 'Radio máximo 1 en x = π/2'),
      ]),
    problem('cuerno', 'Cuerno truncado', disks, 'Gira y = 1/(1 + x) en [0, 3] alrededor del eje x.',
      { a: 0, b: 3, outer: x => 1/(1+x) }, [
        graph('Perfil decreciente de radio 1 a ¼'),
        integral(String.raw`V=\pi\int_0^3\frac{dx}{(1+x)^2}=\tfrac{3\pi}{4}`, 'Discos de radio recíproco'),
      ]),
  ],
].map((problems) => ({
  groups: problems.map(({ groupId, title, method, subtitle }, index) => ({
    groupId, title: (index + 1) + '. ' + title, method, subtitle,
  })),
  cards: problems.flatMap(({ groupId, profile, cards }) => cards.map((card, index) => ({
    ...card, groupId, id: groupId + '-' + index, profile: card.svgType ? profile : undefined,
  }))),
}));
