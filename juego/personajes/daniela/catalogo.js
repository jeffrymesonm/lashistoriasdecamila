// personajes/daniela/catalogo.js — Daniela ("Dani"), la novia: su look de la serie, sus caras y sus piezas.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const J = global.Juego || {};
  const B = enNode ? require('./base.js') : J.bases.daniela;
  const extra = enNode ? require('./piezas.js') : J.piezasDe.daniela;
  const { piezaAuto } = enNode ? require('../../piezas/caras.js') : J.piezas.caras;
  const { agregarNombres } = enNode ? require('../../colores.js') : J.colores;
  const V = enNode ? require('../../piezas/vestuario.js') : J.piezas.vestuario;

  const pintar = (svg, original, color) => (color && color !== original ? svg.split(original).join(color) : svg);

  const PELO = ['#2a2226', '#4A2F23', '#7A4B2A', '#D9A441', '#B5442B', '#7C5CFA'];
  const BLUSA = ['#ff7a66', '#FF8FAB', '#5BC8F5', '#FFCE2E', '#2FB57E', '#7C5CFA'];
  const TENIS = ['#ffffff', '#FF4B6E', '#5BC8F5', '#FFCE2E', '#1C1410'];
  agregarNombres({ '#2a2226': 'Negro de Dani', '#ff7a66': 'Coral de Dani' });

  const pelo = {
    id: 'cola-rizos', ranura: 'pelo', nombre: 'Cola de rizos', colores: PELO,
    dibujar: (c) => ({ 'pelo-atras': pintar(B.capas['pelo-atras'], PELO[0], c), flequillo: pintar(B.capas.flequillo, PELO[0], c) }),
  };
  // la blusa coral de lunares; las mangas de globo van encima de los brazos
  const blusa = {
    id: 'blusa-lunares', ranura: 'ropa', nombre: 'Blusa de lunares y jeans', colores: BLUSA,
    dibujar: (c) => ({ ropa: pintar(B.capas.ropa, BLUSA[0], c), mangas: pintar(B.capas.mangas, BLUSA[0], c) }),
  };
  // tenis blancos con detalles coral: cambia el blanco (las agujetas siguen coral)
  const tenis = {
    id: 'tenis-blancos', ranura: 'zapatos', nombre: 'Tenis blancos', colores: TENIS,
    dibujar: (c) => ({ zapatos: pintar(B.capas.zapatos, TENIS[0], c) }),
  };
  // el moño blanco de novia va detrás de la cabeza, junto a la cola (como en la serie)
  const mono = { id: 'mono-novia', ranura: 'extras', nombre: 'Moño blanco', colores: null, dibujar: () => ({ 'pelo-atras': `<g data-mono-dani="1">${B.capas.mono}</g>` }) };

  const cara = (id, nombre, ojos, boca, cejas = 'normales') => ({
    id, ranura: 'cara', nombre, colores: null,
    dibujar: () => ({ cara: `<g data-ojos="1">${B.caras.ojos[ojos]}</g><g data-cejas="1">${B.caras.cejas[cejas]}</g><g data-boca="1">${B.caras.bocas[boca]}</g>` }),
  });
  const caras = [
    cara('normal', 'Sonriente', 'normales', 'sonrisa'),
    cara('feliz', 'Feliz', 'felices', 'carcajada'),
    cara('sorpresa', '¡Sorpresa!', 'sorpresa', 'o', 'arriba'),
    cara('picara', 'Pícara 😏', 'guino', 'picara', 'picara'),
    cara('inspectora', 'Inspectora', 'inspectora', 'seria', 'enojo'),
    cara('enamorada', 'Enamorada', 'corazones', 'sonrisa', 'arriba'),
  ];
  const caraAutomatica = { arriba: 'feliz', centro: 'normal', abajo: 'sorpresa' };
  const auto = piezaAuto(caraAutomatica, new Map(caras.map((p) => [p.id, p])));

  const catalogo = {
    personaje: { id: 'daniela', nombre: 'Daniela' },
    zapatosEncima: true, // los tenis van encima del dobladillo de los jeans
    viewBox: B.viewBox,
    fijos: { cuerpo: () => V.piernasDePiel(extra.geo) + B.capas.piel + B.capas.cuerpo, manos: () => B.capas.manos, cabeza: () => B.capas.cabeza },
    caraAutomatica,
    ranuras: [
      { id: 'pelo', peso: 25, original: 'cola-rizos', recorte: '300 410 480 640' },
      { id: 'ropa', peso: 30, original: 'blusa-lunares', recorte: '300 1000 480 700' },
      { id: 'zapatos', peso: 15, original: 'tenis-blancos', recorte: '360 1600 360 130' },
      { id: 'cara', peso: 0, original: 'auto', recorte: '400 770 280 290' },
      { id: 'extras', peso: 30, original: ['mono-novia'], recorte: '300 410 480 640' },
    ],
    pestanas: [
      { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
      { id: 'cara', nombre: 'Cara', ranuras: ['cara'] },
      { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
      { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
    ],
    piezas: [pelo, blusa, tenis, auto, ...caras, mono, ...extra.piezas],
  };

  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = { catalogo };
  else (J.catalogos = J.catalogos || {}).daniela = catalogo;
})(globalThis);
