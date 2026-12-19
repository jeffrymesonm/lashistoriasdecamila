// piezas/unas-lentes-ojos.js — uñas y armazones nuevos de Camila. Las originales (uñas cortas, redondos con cinta
// y el color de ojos) viven en piezas/antes.js; las paletas son las de geometria.js.
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;

  const espejo = (svg) => `<g transform="translate(560 0) scale(-1 1)">${svg}</g>`;
  const pieza = (id, ranura, nombre, colores, capa, dibujar) => ({ id, ranura, nombre, colores, dibujar: (c, e) => ({ [capa]: dibujar(c, e) }) });
  const unas = (id, nombre, forma) => pieza(id, 'unas', nombre, G.PALETA_UNAS, 'unas', (color) => G.dibujarUnas(color, forma));

  // ───────────── armazones ─────────────
  const patillas = (color, y) => `<path d="M167 ${y + 8} L124 ${y} M393 ${y + 8} L436 ${y}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>`;

  const redondos = pieza('redondos', 'lentes', 'Redondos', G.PALETA_MARCOS, 'lentes', (color) => {
    const lente = (cx) => `<circle data-lente="1" cx="${cx}" cy="408" r="50" fill="rgba(255,255,255,0.18)" stroke="${color}" stroke-width="8"/>`;
    return `<g>${lente(218)}${lente(342)}<path d="M268 404 Q280 394 292 404" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>${patillas(color, 404)}</g>`;
  });

  const gatito = pieza('gatito', 'lentes', 'Gatito', G.PALETA_MARCOS, 'lentes', (color) => {
    const cx = 218;
    const cy = 408;
    const lente = `<path data-lente="1" d="M${cx - 54} ${cy - 30} Q ${cx - 10} ${cy - 54} ${cx + 34} ${cy - 30} Q ${cx + 58} ${cy - 4} ${cx + 40} ${cy + 28} Q ${cx + 10} ${cy + 50} ${cx - 26} ${cy + 36} Q ${cx - 56} ${cy + 16} ${cx - 54} ${cy - 30} Z" fill="rgba(255,255,255,0.18)" stroke="${color}" stroke-width="8" stroke-linejoin="round"/>`;
    return `<g>${lente}${espejo(lente)}<path d="M268 404 Q280 394 292 404" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>${patillas(color, 392)}</g>`;
  });

  const sol = pieza('sol', 'lentes', 'De sol', G.PALETA_MARCOS, 'lentes', (color) => {
    const lente = (x) => `<rect data-lente="1" x="${x}" y="376" width="108" height="76" rx="30" fill="rgba(28,20,16,0.88)" stroke="${color}" stroke-width="8"/><path d="M${x + 22} 392 L${x + 44} 392 M${x + 22} 404 L${x + 34} 404" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
    return `<g>${lente(164)}${lente(288)}<path d="M272 402 L288 402" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/>${patillas(color, 396)}</g>`;
  });

  const ninguno = pieza('ninguno', 'lentes', 'Sin lentes', null, 'lentes', () => '<g data-sin-lentes="1"/>');

  const api = { piezas: [unas('largas', 'Uñas largas', 'largas'), unas('estrellitas', 'Uñas con estrellitas', 'estrellitas'), ninguno, redondos, gatito, sol] };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).unasLentesOjos = api;
  }
})(globalThis);
