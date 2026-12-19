// personajes/valeria/catalogo.js — Valeria 👑: su look de la serie (copiado de los videos), sus caras y sus piezas.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const J = global.Juego || {};
  const B = enNode ? require('./base.js') : J.bases.valeria;
  const extra = enNode ? require('./piezas.js') : J.piezasDe.valeria;
  const { piezaAuto } = enNode ? require('../../piezas/caras.js') : J.piezas.caras;
  const { agregarNombres } = enNode ? require('../../colores.js') : J.colores;
  const V = enNode ? require('../../piezas/vestuario.js') : J.piezas.vestuario;

  // Cambia un color del dibujo de la serie por otro (la primera opción de cada paleta es el color de la serie).
  const pintar = (svg, original, color) => (color && color !== original ? svg.split(original).join(color) : svg);

  const PELO = ['#4a2c22', '#1C1410', '#7A4B2A', '#D9A441', '#B5442B', '#7C5CFA'];
  const VESTIDO = ['#b197fc', '#FF8FAB', '#5BC8F5', '#FFCE2E', '#2FB57E'];
  const TACONES = ['#9775fa', '#1C1410', '#FF4B6E', '#C0C0C8', '#FFFFFF'];
  agregarNombres({ '#4a2c22': 'Castaño de Valeria', '#b197fc': 'Lila de Valeria', '#9775fa': 'Violeta' });

  // ───────────── su look de la serie ─────────────
  const peloSerie = {
    id: 'pelo-serie', ranura: 'pelo', nombre: 'Melena de la serie', colores: PELO,
    dibujar: (c) => ({
      'pelo-atras': pintar(B.capas['pelo-atras'], PELO[0], c),
      'pelo-medio': pintar(B.capas['pelo-medio'], PELO[0], c),
      'pelo-frente': pintar(B.capas['pelo-frente'], PELO[0], c),
    }),
  };
  const vestidoSerie = {
    id: 'vestido-serie', ranura: 'ropa', nombre: 'Vestido lila', colores: VESTIDO,
    dibujar: (c) => ({ ropa: pintar(B.capas.ropa, VESTIDO[0], c) }),
  };
  const taconesSerie = {
    id: 'tacones-lila', ranura: 'zapatos', nombre: 'Tacones', colores: TACONES,
    dibujar: (c) => ({ zapatos: pintar(B.capas.zapatos, TACONES[0], c) }),
  };
  const flor = { id: 'flor', ranura: 'extras', nombre: 'Flor blanca', colores: null, dibujar: () => ({ extras: `<g data-flor="1">${B.capas.flor}</g>` }) };

  // ───────────── caras (ojos + cejas + boca de la serie) ─────────────
  const cara = (id, nombre, ojos, boca, cejas = 'normales') => ({
    id, ranura: 'cara', nombre, colores: null,
    dibujar: () => ({ cara: `<g data-ojos="1">${B.caras.ojos[ojos]}</g><g data-cejas="1">${B.caras.cejas[cejas]}</g><g data-boca="1">${B.caras.bocas[boca]}</g>` }),
  });
  const caras = [
    cara('burlona', 'Burlona', 'burlona', 'burlona'),
    cara('risa', 'Carcajada', 'felices', 'risa'),
    cara('enojo', 'Enojada', 'entrecerrados', 'enojo'),
    cara('dulce', 'Dulce (de mentira)', 'felices', 'dulce'),
    cara('sorpresa', '¡Sorpresa!', 'sorpresa', 'o'),
    cara('puchero', 'Puchero', 'puchero', 'puchero', 'tristes'),
  ];
  const caraAutomatica = { arriba: 'risa', centro: 'burlona', abajo: 'puchero' };
  const auto = piezaAuto(caraAutomatica, new Map(caras.map((p) => [p.id, p])));

  const catalogo = {
    personaje: { id: 'valeria', nombre: 'Valeria' },
    viewBox: B.viewBox,
    fijos: { cuerpo: () => V.piernasDePiel(extra.geo) + B.capas.piel + B.capas.cuerpo, manos: () => B.capas.manos, cabeza: () => B.capas.cabeza },
    caraAutomatica,
    ranuras: [
      { id: 'pelo', peso: 25, original: 'pelo-serie', recorte: '300 600 480 700' },
      { id: 'ropa', peso: 30, original: 'vestido-serie', recorte: '290 1000 500 600' },
      { id: 'zapatos', peso: 15, original: 'tacones-lila', recorte: '380 1500 320 230' },
      { id: 'cara', peso: 0, original: 'auto', recorte: '400 770 280 300' },
      { id: 'extras', peso: 30, original: ['flor'], recorte: '300 600 480 700' },
    ],
    pestanas: [
      { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
      { id: 'cara', nombre: 'Cara', ranuras: ['cara'] },
      { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
      { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
    ],
    piezas: [peloSerie, vestidoSerie, taconesSerie, auto, ...caras, flor, ...extra.piezas],
  };

  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = { catalogo };
  else (J.catalogos = J.catalogos || {}).valeria = catalogo;
})(globalThis);
