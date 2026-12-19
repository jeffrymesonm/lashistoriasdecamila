// piezas/extras.js — extras nuevos de Camila. Los cuatro del "antes" (pecas, ojeras, curita y pajarito) viven en
// piezas/antes.js. Todos dibujan en la capa 'extras', la de más arriba.
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;
  const { TINTA, trazo, mezclar } = G;

  const oscuro = (c, t = 0.15) => mezclar(c, '#000000', t);
  const claro = (c, t = 0.3) => mezclar(c, '#FFFFFF', t);
  const extra = (id, nombre, colores, dibujar) => ({ id, ranura: 'extras', nombre, colores, dibujar: (c, e) => ({ extras: dibujar(c, e) }) });

  const PALETA = ['#FF4B6E', '#FFCE2E', '#5BC8F5', '#7C5CFA', '#2FB57E', '#1C1410'];

  // Par de aretes de aro con una gotita; tapa el arete dorado que Camila ya trae en la oreja izquierda.
  const aretes = extra('aretes', 'Aretes', ['#F2B705', '#C0C0C8', '#FF8FAB'], (color) => {
    const arete = (cx) =>
      `<circle cx="${cx}" cy="452" r="13" fill="none" stroke="${TINTA}" stroke-width="10"/><circle cx="${cx}" cy="452" r="13" fill="none" stroke="${color}" stroke-width="5"/>` +
      `<circle cx="${cx}" cy="476" r="7" fill="${color}" ${trazo(3)}/>`;
    return arete(120) + arete(440);
  });

  const collar = extra('collar', 'Collar con corazón', ['#F2B705', '#C0C0C8', '#FF4B6E', '#5BC8F5', '#7C5CFA', '#2FB57E'], (color) => {
    const cadena = 'M232 576 Q 280 640 328 576';
    return `<path d="${cadena}" fill="none" stroke="${TINTA}" stroke-width="9" stroke-linecap="round"/><path d="${cadena}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round"/>` +
      `<path d="M280 638 l-13 -16 a7.5 7.5 0 0 1 13 -9 a7.5 7.5 0 0 1 13 9 Z" fill="${color}" ${trazo(3.5)}/>`;
  });

  // Lazo de pelo en el lado izquierdo de la cabeza, un poco chueco.
  // Si el peinado ya trae su lazo ("Moño con lazo"), este no se dibuja: nunca hay dos lazos.
  const lazo = extra('lazo', 'Lazo de pelo', PALETA, (color, estado) => {
    if (estado && estado.piezas && estado.piezas.pelo && estado.piezas.pelo.id === 'mono-lazo') return '';
    const borde = oscuro(color, 0.18);
    return `<g data-lazo="1" transform="rotate(-25 186 252)">` +
      `<path d="M178 258 L156 296 L186 282 Z M194 258 L216 296 L188 282 Z" fill="${borde}" ${trazo(4)}/>` +
      `<ellipse cx="150" cy="252" rx="32" ry="19" fill="${color}" ${trazo(5)}/><ellipse cx="222" cy="252" rx="32" ry="19" fill="${color}" ${trazo(5)}/>` +
      `<circle cx="186" cy="252" r="11" fill="${color}" ${trazo(5)}/></g>`;
  });

  // Gorro tejido con pompón; deja a la vista las cejas y el flequillo.
  const gorro = extra('gorro', 'Gorro con pompón', PALETA, (color) => {
    const borde = oscuro(color, 0.18);
    return `<path d="M126 316 C 112 214 192 168 280 168 C 368 168 448 214 434 316 Z" fill="${color}" ${trazo(6)}/>` +
      `<path d="M200 196 Q 190 250 192 312 M250 178 L248 312 M310 178 L312 312 M360 196 Q 370 250 368 312" fill="none" stroke="${borde}" stroke-width="4" opacity=".5"/>` +
      `<rect x="118" y="268" width="324" height="46" rx="20" fill="${borde}" ${trazo(6)}/>` +
      `<circle cx="280" cy="160" r="24" fill="${claro(color, 0.4)}" ${trazo(5)}/>`;
  });

  const api = { piezas: [aretes, collar, lazo, gorro] };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).extras = api;
  }
})(globalThis);
