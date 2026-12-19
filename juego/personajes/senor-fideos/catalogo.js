// personajes/senor-fideos/catalogo.js — el señor de los fideos 🍜: su look de la serie, sus caras y sus piezas.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const J = global.Juego || {};
  const B = enNode ? require('./base.js') : J.bases['senor-fideos'];
  const extra = enNode ? require('./piezas.js') : J.piezasDe['senor-fideos'];
  const { piezaAuto } = enNode ? require('../../piezas/caras.js') : J.piezas.caras;
  const { agregarNombres } = enNode ? require('../../colores.js') : J.colores;
  const V = enNode ? require('../../piezas/vestuario.js') : J.piezas.vestuario;

  const pintar = (svg, original, color) => (color && color !== original ? svg.split(original).join(color) : svg);

  const CANAS = ['#adb5bd', '#FFFFFF', '#3B2620', '#1C1410', '#D9A441', '#5BC8F5'];
  const CAMISA = ['#e03131', '#5BC8F5', '#2FB57E', '#FFCE2E', '#7C5CFA', '#1C1410'];
  const TENIS = ['#ffffff', '#1C1410', '#FFCE2E', '#5BC8F5', '#FF4B6E'];
  agregarNombres({ '#adb5bd': 'Canas', '#e03131': 'Rojo fideo' });

  const canas = {
    id: 'canas', ranura: 'pelo', nombre: 'Canas de los lados', colores: CANAS,
    dibujar: (c) => ({ flequillo: pintar(B.capas.flequillo, CANAS[0], c) }),
  };
  // En el bolsillo del delantal, en la serie, va un 🍜 (texto): aquí es un tazón dibujado con formas.
  const TAZON = '<g data-tazon="1"><path d="M524 1278 L546 1262 M530 1280 L556 1266" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/><path d="M520 1288 q4 -9 8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="#f2d16b" stroke-width="4" stroke-linecap="round"/><path d="M516 1290 h48 q0 22 -24 22 q-24 0 -24 -22 z" fill="#e03131" stroke="#1c1410" stroke-width="3"/></g>';
  // la camisa roja con delantal blanco: cambia la camisa (el delantal y el tazón se quedan)
  const delantal = {
    id: 'delantal-rojo', ranura: 'ropa', nombre: 'Camisa roja y delantal', colores: CAMISA,
    dibujar: (c) => ({ ropa: pintar(B.capas.ropa, CAMISA[0], c) + TAZON }),
  };
  // tenis blancos con raya roja: cambia el blanco
  const tenis = {
    id: 'tenis-nuevos', ranura: 'zapatos', nombre: 'Tenis nuevos', colores: TENIS,
    dibujar: (c) => ({ zapatos: pintar(B.capas.zapatos, TENIS[0], c) }),
  };
  const gorro = { id: 'gorro-papel', ranura: 'extras', nombre: 'Gorro de papel', colores: null, dibujar: () => ({ extras: `<g data-gorro-papel="1" data-sombrero="1">${B.capas.gorro}</g>` }) };

  const cara = (id, nombre, ojos, boca) => ({
    id, ranura: 'cara', nombre, colores: null,
    dibujar: () => ({ cara: `<g data-ojos="1">${B.caras.ojos[ojos]}</g><g data-cejas="1">${B.caras.cejas.normales}</g><g data-boca="1">${B.caras.bocas[boca]}</g>` }),
  });
  const caras = [
    cara('normal', 'De siempre', 'normales', 'normal'),
    cara('feliz', 'Feliz', 'felices', 'sonrisa'),
    cara('sorpresa', '¡Sorpresa!', 'sorpresa', 'o'),
    cara('enamorado', 'Enamorado', 'corazones', 'sonrisa'),
  ];
  const caraAutomatica = { arriba: 'feliz', centro: 'normal', abajo: 'sorpresa' };
  const auto = piezaAuto(caraAutomatica, new Map(caras.map((p) => [p.id, p])));

  const catalogo = {
    personaje: { id: 'senor-fideos', nombre: 'Señor de los fideos' },
    zapatosEncima: true, // los tenis van encima del pantalón
    viewBox: B.viewBox,
    fijos: { cuerpo: () => V.piernasDePiel(extra.geo) + B.capas.piel + B.capas.cuerpo, manos: () => B.capas.manos, cabeza: () => B.capas.cabeza },
    caraAutomatica,
    ranuras: [
      { id: 'pelo', peso: 25, original: 'canas', recorte: '360 560 360 360' },
      { id: 'ropa', peso: 30, original: 'delantal-rojo', recorte: '320 1030 440 700' },
      { id: 'zapatos', peso: 15, original: 'tenis-nuevos', recorte: '380 1620 320 110' },
      { id: 'cara', peso: 0, original: 'auto', recorte: '400 760 280 280' },
      { id: 'extras', peso: 30, original: ['gorro-papel'], recorte: '330 545 420 700' },
    ],
    pestanas: [
      { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
      { id: 'cara', nombre: 'Cara', ranuras: ['cara'] },
      { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
      { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
    ],
    piezas: [canas, delantal, tenis, auto, ...caras, gorro, ...extra.piezas],
  };

  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = { catalogo };
  else (J.catalogos = J.catalogos || {})['senor-fideos'] = catalogo;
})(globalThis);
