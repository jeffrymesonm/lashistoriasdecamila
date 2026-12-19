// personajes/jefa/catalogo.js — la jefa de DEPORTES RAYO ⚡: su look de la serie, sus caras y sus piezas.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const J = global.Juego || {};
  const B = enNode ? require('./base.js') : J.bases.jefa;
  const extra = enNode ? require('./piezas.js') : J.piezasDe.jefa;
  const { piezaAuto } = enNode ? require('../../piezas/caras.js') : J.piezas.caras;
  const { agregarNombres } = enNode ? require('../../colores.js') : J.colores;
  const V = enNode ? require('../../piezas/vestuario.js') : J.piezas.vestuario;

  const pintar = (svg, original, color) => (color && color !== original ? svg.split(original).join(color) : svg);

  const PELO = ['#2b1d16', '#7A4B2A', '#D9A441', '#B5442B', '#1C1410', '#7C5CFA'];
  const POLO = ['#12b886', '#FF4B6E', '#5BC8F5', '#FFCE2E', '#7C5CFA', '#1C1410'];
  const TENIS = ['#ffffff', '#FF4B6E', '#20c997', '#FFCE2E', '#1C1410'];
  agregarNombres({ '#2b1d16': 'Castaño de la jefa', '#12b886': 'Turquesa RAYO', '#20c997': 'Turquesa claro' });

  // la coleta y la visera turquesa con su rayo: la visera no cambia con el color del pelo
  const peinado = {
    id: 'coleta-visera', ranura: 'pelo', nombre: 'Coleta con visera', colores: PELO,
    dibujar: (c) => ({ 'pelo-atras': pintar(B.capas['pelo-atras'], PELO[0], c), flequillo: pintar(B.capas.flequillo, PELO[0], c) }),
  };
  const polo = {
    id: 'polo-rayo', ranura: 'ropa', nombre: 'Polo de DEPORTES RAYO', colores: POLO,
    dibujar: (c) => ({ ropa: pintar(B.capas.ropa, POLO[0], c), mangas: pintar(B.capas.mangas, POLO[0], c) }),
  };
  const tenis = {
    id: 'tenis-blancos', ranura: 'zapatos', nombre: 'Tenis blancos', colores: TENIS,
    dibujar: (c) => ({ zapatos: pintar(B.capas.zapatos, TENIS[0], c) }),
  };
  const silbato = { id: 'silbato', ranura: 'extras', nombre: 'Silbato', colores: null, dibujar: () => ({ extras: `<g data-silbato="1">${B.capas.silbato}</g>` }) };

  // Boquita de sorpresa en el estilo de la serie (su dibujo no trae una).
  const BOCA_O = '<ellipse cx="540" cy="1000" rx="15" ry="19" fill="#5c1a1a" stroke="#1c1410" stroke-width="5"/><ellipse cx="540" cy="1011" rx="8" ry="5" fill="#e86a79"/>';
  const bocas = { ...B.caras.bocas, o: BOCA_O };
  const cara = (id, nombre, ojos, boca) => ({
    id, ranura: 'cara', nombre, colores: null,
    dibujar: () => ({ cara: `<g data-ojos="1">${B.caras.ojos[ojos]}</g><g data-cejas="1">${B.caras.cejas.normales}</g><g data-boca="1">${bocas[boca]}</g>` }),
  });
  const caras = [
    cara('seria', 'Seria', 'normales', 'seria'),
    cara('feliz', '¡Contratada!', 'felices', 'sonrisa'),
    cara('sorpresa', '¡Sorpresa!', 'sorpresa', 'o'),
    cara('enamorada', 'Enamorada', 'corazones', 'sonrisa'),
  ];
  const caraAutomatica = { arriba: 'feliz', centro: 'seria', abajo: 'sorpresa' };
  const auto = piezaAuto(caraAutomatica, new Map(caras.map((p) => [p.id, p])));

  const catalogo = {
    personaje: { id: 'jefa', nombre: 'La jefa' },
    zapatosEncima: true, // los tenis van encima de los leggings
    viewBox: B.viewBox,
    fijos: { cuerpo: () => V.piernasDePiel(extra.geo) + B.capas.piel + B.capas.cuerpo, manos: () => B.capas.manos, cabeza: () => B.capas.cabeza },
    caraAutomatica,
    ranuras: [
      { id: 'pelo', peso: 25, original: 'coleta-visera', recorte: '340 660 420 420' },
      { id: 'ropa', peso: 30, original: 'polo-rayo', recorte: '310 1020 470 700' },
      { id: 'zapatos', peso: 15, original: 'tenis-blancos', recorte: '380 1620 320 110' },
      { id: 'cara', peso: 0, original: 'auto', recorte: '410 800 260 260' },
      { id: 'extras', peso: 30, original: ['silbato'], recorte: '320 660 440 700' },
    ],
    pestanas: [
      { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
      { id: 'cara', nombre: 'Cara', ranuras: ['cara'] },
      { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
      { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
    ],
    piezas: [peinado, polo, tenis, auto, ...caras, silbato, ...extra.piezas],
  };

  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = { catalogo };
  else (J.catalogos = J.catalogos || {}).jefa = catalogo;
})(globalThis);
