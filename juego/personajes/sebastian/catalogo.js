// personajes/sebastian/catalogo.js — Sebastián ("Sebas"), el novio de Daniela: su look de la serie, caras y piezas.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const J = global.Juego || {};
  const B = enNode ? require('./base.js') : J.bases.sebastian;
  const extra = enNode ? require('./piezas.js') : J.piezasDe.sebastian;
  const { piezaAuto } = enNode ? require('../../piezas/caras.js') : J.piezas.caras;
  const { agregarNombres } = enNode ? require('../../colores.js') : J.colores;
  const V = enNode ? require('../../piezas/vestuario.js') : J.piezas.vestuario;

  const pintar = (svg, original, color) => (color && color !== original ? svg.split(original).join(color) : svg);
  const mezclar = (a, b, t) => {
    const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [n(a), n(b)];
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };

  const PELO = ['#f2c14e', '#7A4B2A', '#3B2620', '#1C1410', '#B5442B', '#C0C0C8'];
  const CAMISA = ['#90cdf4', '#FFFFFF', '#FF8FAB', '#2FB57E', '#FFCE2E', '#7C5CFA'];
  const ZAPATOS = ['#7a4a28', '#1C1410', '#FFFFFF', '#B5442B', '#5BC8F5'];
  agregarNombres({ '#f2c14e': 'Rubio de Sebas', '#90cdf4': 'Celeste de Sebas', '#7a4a28': 'Café de Sebas' });

  // el pelo cambia junto con su sombra (#cf961d)
  const pelo = {
    id: 'rubio-de-lado', ranura: 'pelo', nombre: 'Peinado de lado', colores: PELO,
    dibujar: (c) => ({ flequillo: c && c !== PELO[0] ? pintar(pintar(B.capas.flequillo, PELO[0], c), '#cf961d', mezclar(c, '#000000', 0.2)) : B.capas.flequillo }),
  };
  // la camisa cambia junto con su tono de costuras (#5fa8dc) y de cuello y puños (#c9e8fc)
  const recolorCamisa = (svg, c) => (c && c !== CAMISA[0]
    ? pintar(pintar(pintar(svg, CAMISA[0], c), '#5fa8dc', mezclar(c, '#000000', 0.2)), '#c9e8fc', mezclar(c, '#FFFFFF', 0.5))
    : svg);
  const camisa = {
    id: 'camisa-celeste', ranura: 'ropa', nombre: 'Camisa y pantalón caqui', colores: CAMISA,
    dibujar: (c) => ({ ropa: recolorCamisa(B.capas.ropa, c), mangas: recolorCamisa(B.capas.mangas, c) }),
  };
  const zapatos = {
    id: 'zapatos-cafe', ranura: 'zapatos', nombre: 'Zapatos cafés', colores: ZAPATOS,
    dibujar: (c) => ({ zapatos: pintar(B.capas.zapatos, ZAPATOS[0], c) }),
  };

  const cara = (id, nombre, ojos, boca, cejas = 'normales') => ({
    id, ranura: 'cara', nombre, colores: null,
    dibujar: () => ({ cara: `<g data-ojos="1">${B.caras.ojos[ojos]}</g><g data-cejas="1">${B.caras.cejas[cejas]}</g><g data-boca="1">${B.caras.bocas[boca]}</g>` }),
  });
  const caras = [
    cara('normal', 'Tranquilo', 'normales', 'sonrisa'),
    cara('feliz', 'Feliz', 'felices', 'carcajada', 'arriba'),
    cara('pensando', 'Pensando', 'pensando', 'hmm', 'pensando'),
    cara('wow', '¡Wow!', 'wow', 'o', 'arriba'),
    cara('dolor', '¡Auch, la lámpara!', 'dolor', 'auch', 'preocupado'),
  ];
  const caraAutomatica = { arriba: 'feliz', centro: 'normal', abajo: 'dolor' };
  const auto = piezaAuto(caraAutomatica, new Map(caras.map((p) => [p.id, p])));

  const catalogo = {
    personaje: { id: 'sebastian', nombre: 'Sebastián' },
    zapatosEncima: true, // los zapatos van encima del bajo del pantalón
    viewBox: B.viewBox,
    fijos: { cuerpo: () => V.piernasDePiel(extra.geo) + B.capas.piel + B.capas.cuerpo, manos: () => B.capas.manos, cabeza: () => B.capas.cabeza },
    caraAutomatica,
    ranuras: [
      { id: 'pelo', peso: 25, original: 'rubio-de-lado', recorte: '370 170 340 340' },
      { id: 'ropa', peso: 30, original: 'camisa-celeste', recorte: '300 560 480 1160' },
      { id: 'zapatos', peso: 15, original: 'zapatos-cafe', recorte: '380 1620 320 110' },
      { id: 'cara', peso: 0, original: 'auto', recorte: '420 290 240 240' },
      { id: 'extras', peso: 30, original: [], recorte: '300 170 480 700' },
    ],
    pestanas: [
      { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
      { id: 'cara', nombre: 'Cara', ranuras: ['cara'] },
      { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
      { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
    ],
    piezas: [pelo, camisa, zapatos, auto, ...caras, ...extra.piezas],
  };

  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = { catalogo };
  else (J.catalogos = J.catalogos || {}).sebastian = catalogo;
})(globalThis);
