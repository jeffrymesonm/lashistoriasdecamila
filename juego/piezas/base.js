// piezas/base.js — el cuerpo fijo de Camila: dos grupos que ninguna pieza cambia.
//   cuerpo(): cabeza, cara sin ojos, cuello, tronco, brazos y piernas (debajo de la ropa).
//   manos():  manos con 5 dedos cada una (encima de la ropa, para que ninguna prenda las tape).
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;
  const { TINTA, PIEL, RUBOR, trazo } = G;

  const relleno = `fill="${PIEL}"`;

  function cuerpo() {
    const T = trazo(6);
    const { cx, cy, rx, ry } = G.cabeza;
    return [
      // piernas
      `<rect x="165" y="930" width="70" height="262" rx="30" ${relleno} ${T}/>`,
      `<rect x="325" y="930" width="70" height="262" rx="30" ${relleno} ${T}/>`,
      // tronco y brazos (la ropa los cubre)
      `<path d="M122 612 Q 128 574 196 572 L 364 572 Q 432 574 438 612 L 430 950 L 130 950 Z" ${relleno} ${T}/>`,
      `<path d="M108 640 Q 104 600 140 598 Q 176 598 176 636 L 112 872 L 52 872 Z" ${relleno} ${T}/>`,
      `<path d="M452 640 Q 456 600 420 598 Q 384 598 384 636 L 448 872 L 508 872 Z" ${relleno} ${T}/>`,
      // cuello
      `<rect x="245" y="525" width="70" height="75" rx="14" ${relleno} ${T}/>`,
      // orejas
      `<ellipse cx="124" cy="410" rx="22" ry="34" ${relleno} ${T}/>`,
      `<ellipse cx="436" cy="410" rx="22" ry="34" ${relleno} ${T}/>`,
      // un solo arete dorado, en la oreja izquierda (rasgo de Camila)
      `<circle cx="120" cy="452" r="13" fill="none" stroke="${TINTA}" stroke-width="10"/>`,
      `<circle cx="120" cy="452" r="13" fill="none" stroke="#F2B705" stroke-width="5"/>`,
      // cabeza
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${relleno} ${T}/>`,
      // rubor y nariz (los ojos, las cejas y la boca son la cara: piezas/caras.js)
      `<ellipse cx="186" cy="462" rx="28" ry="15" fill="${RUBOR}"/>`,
      `<ellipse cx="374" cy="462" rx="28" ry="15" fill="${RUBOR}"/>`,
      `<path d="M270 452 Q280 462 290 452" fill="none" ${trazo(5)}/>`,
    ].join('');
  }

  function manos() {
    const T = trazo(5);
    return ['izq', 'der']
      .map((lado) => {
        const m = G.manos[lado];
        const digitos = m.digitos
          .map((d) => {
            const giro = d.transformacion ? ` transform="${d.transformacion}"` : '';
            return `<rect data-dedo="${lado}-${d.id}" x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="${d.w / 2}" ${relleno} ${T}${giro}/>`;
          })
          .join('');
        const p = m.palma;
        return `<g data-mano="${lado}">${digitos}<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.rx}" ${relleno} ${T}/></g>`;
      })
      .join('');
  }

  const api = { cuerpo, manos };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).base = api;
  }
})(globalThis);
