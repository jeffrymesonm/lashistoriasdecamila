// personajes/sebastian/piezas.js — piezas de glow-up y glow-down de Sebastián, hechas con el vestuario compartido
// (piezas/vestuario.js) a la medida de su cuerpo de la serie (muy alto).
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const V = enNode ? require('../../piezas/vestuario.js') : global.Juego.piezas.vestuario;

  // Su cuerpo, en el espacio de su dibujo (medido con herramientas/medir-cuerpo.mjs).
  const geo = {
    piel: '#f5cfaa',
    cara: { cx: 540, cy: 380, rx: 126, ry: 143 },
    ojosY: 384,
    bocaY: 466,
    cuelloY: 584,
    hombros: { y: 628, izq: 416, der: 664 },
    brazos: { izq: [[416, 628], [396, 870], [390, 1060]], der: [[664, 628], [684, 870], [690, 1060]], ancho: 54 },
    cintura: { y: 1060, ancho: 230 },
    cadera: { ancho: 230 },
    piernas: { izq: 488, der: 592, ancho: 100, y1: 1650 },
    pies: { izq: [468, 1678], der: [613, 1678], rx: 66, ry: 26 },
  };

  const PELO = ['#f2c14e', '#7A4B2A', '#3B2620', '#1C1410', '#B5442B', '#C0C0C8'];
  const piezas = V.crearPiezas(geo, {
    peloColores: PELO,
    pelo: { sube: ['copete', 'corto'], baja: ['electrocutado', 'escoba'] },
    ropa: {
      sube: [['casual', 'casual', V.VIVOS], ['deportivo', 'deportivo', V.VIVOS]],
      baja: ['pijama-barro', 'remendada'],
      lujo: ['traje-novio', 'Traje de novio', 'traje', ['#1C1410', '#4A4A5A', '#3C78D8', '#FFFFFF', '#8E2B4A'], { corbata: 'mono', colorCorbata: '#1C1410' }],
    },
    zapatos: { sube: 'botines' },
    extras: { sube: ['lentes-sol', 'gorra', 'mono-corbata'], baja: ['barro', 'manchas', 'chicle', 'nido'] },
    botarga: 'tenis',
    nombres: { casual: 'Playera y jeans', botarga: 'Botarga de tenis RAYO' },
  });

  const api = { piezas, geo };
  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = api;
  else ((global.Juego = global.Juego || {}).piezasDe = global.Juego.piezasDe || {}).sebastian = api;
})(globalThis);
