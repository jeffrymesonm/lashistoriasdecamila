// personajes/daniela/piezas.js — piezas de glow-up y glow-down de Daniela, hechas con el vestuario compartido
// (piezas/vestuario.js) a la medida de su cuerpo de la serie.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const V = enNode ? require('../../piezas/vestuario.js') : global.Juego.piezas.vestuario;

  // Su cuerpo, en el espacio de su dibujo (medido con herramientas/medir-cuerpo.mjs).
  const geo = {
    piel: '#cd8552',
    cara: { cx: 540, cy: 870, rx: 158, ry: 160 },
    ojosY: 880,
    bocaY: 976,
    cuelloY: 1050,
    hombros: { y: 1068, izq: 372, der: 708 },
    brazos: { izq: [[372, 1068], [345, 1215], [338, 1345]], der: [[708, 1068], [735, 1215], [742, 1345]], ancho: 66 },
    cintura: { y: 1250, ancho: 270 },
    cadera: { ancho: 290 },
    piernas: { izq: 453, der: 627, ancho: 94, y1: 1650 },
    pies: { izq: [458, 1680], der: [622, 1680], rx: 70, ry: 26 },
  };

  const PELO = ['#2a2226', '#4A2F23', '#7A4B2A', '#D9A441', '#B5442B', '#7C5CFA'];
  const piezas = V.crearPiezas(geo, {
    peloColores: PELO,
    pelo: { sube: ['ondas', 'chongo'], baja: ['electrocutado', 'escoba'] },
    ropa: {
      sube: [['vestido-fiesta', 'vestido-fiesta', V.VIVOS], ['deportivo', 'deportivo', V.PASTEL]],
      baja: ['pijama-barro', 'remendada'],
      lujo: ['vestido-novia', 'Vestido de novia', 'vestido-largo', ['#FFFFFF', '#FFF3D6', '#F4A6C0', '#B8A6F0', '#9AD6F2'], { velo: true }],
    },
    zapatos: { sube: 'botines' },
    extras: { sube: ['lentes-sol', 'collar', 'corona'], baja: ['barro', 'manchas', 'chicle', 'nido'] },
    botarga: 'fideos',
    nombres: { botarga: 'Botarga de vaso de fideos' },
  });

  const api = { piezas, geo };
  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = api;
  else ((global.Juego = global.Juego || {}).piezasDe = global.Juego.piezasDe || {}).daniela = api;
})(globalThis);
