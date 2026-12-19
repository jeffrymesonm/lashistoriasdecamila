// personajes/mateo/catalogo.js — Mateo: su look de la serie (copiado de los videos), sus caras y sus piezas.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const J = global.Juego || {};
  const B = enNode ? require('./base.js') : J.bases.mateo;
  const extra = enNode ? require('./piezas.js') : J.piezasDe.mateo;
  const { piezaAuto } = enNode ? require('../../piezas/caras.js') : J.piezas.caras;
  const { agregarNombres } = enNode ? require('../../colores.js') : J.colores;
  const V = enNode ? require('../../piezas/vestuario.js') : J.piezas.vestuario;

  const pintar = (svg, original, color) => (color && color !== original ? svg.split(original).join(color) : svg);

  const PELO = ['#262626', '#4A2F23', '#7A4B2A', '#D9A441', '#B5442B', '#5BC8F5'];
  const SUETER = ['#e3a72f', '#FF4B6E', '#5BC8F5', '#2FB57E', '#7C5CFA', '#FFFFFF'];
  const TENIS = ['#c92a2a', '#1C1410', '#FFFFFF', '#5BC8F5', '#FFCE2E'];
  agregarNombres({ '#262626': 'Negro azabache', '#e3a72f': 'Mostaza de Mateo', '#c92a2a': 'Rojo de Mateo' });

  const rizos = {
    id: 'rizos-serie', ranura: 'pelo', nombre: 'Rizos de la serie', colores: PELO,
    dibujar: (c) => ({ 'pelo-frente': pintar(B.capas['pelo-frente'], PELO[0], c) }),
  };
  const sueter = {
    id: 'sueter-mostaza', ranura: 'ropa', nombre: 'Suéter y jeans', colores: SUETER,
    // el suéter tiene su color y un tono más oscuro en costuras y puños: los dos cambian juntos
    dibujar: (c) => ({ ropa: c && c !== SUETER[0] ? pintar(pintar(B.capas.ropa, SUETER[0], c), '#c98d1c', c) : B.capas.ropa }),
  };
  const tenis = {
    id: 'tenis-rojos', ranura: 'zapatos', nombre: 'Tenis rojos', colores: TENIS,
    dibujar: (c) => ({ zapatos: pintar(B.capas.zapatos, TENIS[0], c) }),
  };
  // con la botarga el brazo queda adentro del disfraz: el reloj no se dibuja (flotaría encima)
  const reloj = {
    id: 'reloj', ranura: 'extras', nombre: 'Reloj', colores: null,
    dibujar: (c, e) => ({ extras: e && e.piezas.ropa.id === 'botarga' ? '' : `<g data-reloj="1">${B.capas.reloj}</g>` }),
  };

  const cara = (id, nombre, ojos, boca) => ({
    id, ranura: 'cara', nombre, colores: null,
    dibujar: () => ({ cara: `<g data-ojos="1">${B.caras.ojos[ojos]}</g><g data-cejas="1">${B.caras.cejas.normales}</g><g data-boca="1">${B.caras.bocas[boca]}</g>` }),
  });
  const caras = [
    cara('normal', 'Sonriente', 'normales', 'sonrisa'),
    cara('feliz', 'Feliz', 'felices', 'sonrisa'),
    cara('guino', 'Guiño', 'guino', 'sonrisa'),
    cara('sorpresa', '¡Sorpresa!', 'normales', 'o'),
    cara('dolor', '¡Auch!', 'dolor', 'dolor'),
  ];
  const caraAutomatica = { arriba: 'feliz', centro: 'normal', abajo: 'dolor' };
  const auto = piezaAuto(caraAutomatica, new Map(caras.map((p) => [p.id, p])));

  const catalogo = {
    personaje: { id: 'mateo', nombre: 'Mateo' },
    zapatosEncima: true, // los tenis van encima del dobladillo de los jeans
    viewBox: B.viewBox,
    fijos: { cuerpo: () => V.piernasDePiel(extra.geo) + B.capas.piel + B.capas.cuerpo, manos: () => B.capas.manos, cabeza: () => B.capas.cabeza },
    caraAutomatica,
    ranuras: [
      { id: 'pelo', peso: 25, original: 'rizos-serie', recorte: '390 610 300 330' },
      { id: 'ropa', peso: 30, original: 'sueter-mostaza', recorte: '320 980 440 700' },
      { id: 'zapatos', peso: 15, original: 'tenis-rojos', recorte: '380 1590 320 140' },
      { id: 'cara', peso: 0, original: 'auto', recorte: '430 760 220 220' },
      { id: 'extras', peso: 30, original: ['reloj'], recorte: '300 620 480 1100' },
    ],
    pestanas: [
      { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
      { id: 'cara', nombre: 'Cara', ranuras: ['cara'] },
      { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
      { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
    ],
    piezas: [rizos, sueter, tenis, auto, ...caras, reloj, ...extra.piezas],
  };

  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = { catalogo };
  else (J.catalogos = J.catalogos || {}).mateo = catalogo;
})(globalThis);
