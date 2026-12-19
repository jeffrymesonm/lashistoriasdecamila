// personajes/valeria/piezas.js — piezas de glow-up y glow-down de Valeria, hechas con el vestuario compartido
// (piezas/vestuario.js) a la medida de su cuerpo de la serie.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const V = enNode ? require('../../piezas/vestuario.js') : global.Juego.piezas.vestuario;

  // Su cuerpo, en el espacio de su dibujo (medido con herramientas/medir-cuerpo.mjs).
  const geo = {
    piel: '#f1c7a5',
    cara: { cx: 540, cy: 872, rx: 148, ry: 162 },
    ojosY: 886,
    bocaY: 990,
    cuelloY: 1046,
    hombros: { y: 1068, izq: 372, der: 708 },
    brazos: { izq: [[372, 1068], [345, 1215], [338, 1345]], der: [[708, 1068], [735, 1215], [742, 1345]], ancho: 50 },
    cintura: { y: 1252, ancho: 250 },
    cadera: { ancho: 300 },
    piernas: { izq: 477, der: 603, ancho: 66, y1: 1650 },
    pies: { izq: [471, 1668], der: [608, 1668], rx: 52, ry: 22 },
  };

  const PELO = ['#4a2c22', '#1C1410', '#7A4B2A', '#D9A441', '#B5442B', '#7C5CFA'];
  const piezas = V.crearPiezas(geo, {
    peloColores: PELO,
    pelo: { sube: ['ondas', 'chongo'], baja: ['electrocutado', 'escoba'] },
    ropa: {
      sube: [['vestido-fiesta', 'vestido-fiesta', V.VIVOS], ['casual', 'casual', V.PASTEL]],
      baja: ['pijama-barro', 'remendada'],
      lujo: ['vestido-dama', 'Vestido de dama de honor', 'vestido-largo', ['#F4A6C0', '#B8A6F0', '#9AD6F2', '#FFCE2E', '#FF4B6E']],
    },
    zapatos: { sube: 'botines' },
    extras: { sube: ['lentes-sol', 'collar', 'corona'], baja: ['barro', 'manchas', 'chicle', 'nido', 'anuario'] },
    botarga: 'tenis',
    nombres: { botarga: 'Botarga de tenis RAYO' },
  });

  const api = { piezas, geo };
  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = api;
  else ((global.Juego = global.Juego || {}).piezasDe = global.Juego.piezasDe || {}).valeria = api;
})(globalThis);
