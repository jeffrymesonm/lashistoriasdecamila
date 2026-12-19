// personajes/jefa/piezas.js — piezas de glow-up y glow-down de la jefa, hechas con el vestuario compartido
// (piezas/vestuario.js) a la medida de su cuerpo de la serie.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const V = enNode ? require('../../piezas/vestuario.js') : global.Juego.piezas.vestuario;

  // Su cuerpo, en el espacio de su dibujo (medido con herramientas/medir-cuerpo.mjs). Brazos de un solo tramo.
  const geo = {
    piel: '#c68b59',
    cara: { cx: 540, cy: 884, rx: 146, ry: 148 },
    ojosY: 920,
    bocaY: 994,
    cuelloY: 1050,
    hombros: { y: 1072, izq: 400, der: 680 },
    brazos: { izq: [[400, 1072], [386, 1181], [372, 1290]], der: [[680, 1072], [694, 1181], [708, 1290]], ancho: 68 },
    cintura: { y: 1262, ancho: 300 },
    cadera: { ancho: 240 },
    piernas: { izq: 484, der: 596, ancho: 92, y1: 1650 },
    pies: { izq: [474, 1678], der: [606, 1678], rx: 70, ry: 26 },
  };

  const PELO = ['#2b1d16', '#7A4B2A', '#D9A441', '#B5442B', '#1C1410', '#7C5CFA'];
  const piezas = V.crearPiezas(geo, {
    peloColores: PELO,
    pelo: { sube: ['suelto-brillante', 'chongo'], baja: ['electrocutado', 'escoba'] },
    ropa: {
      sube: [['vestido-fiesta', 'vestido-fiesta', V.VIVOS], ['casual', 'casual', V.PASTEL]],
      baja: ['pijama-barro', 'remendada'],
      lujo: ['chandal-dorado', 'Chándal dorado con medalla', 'chandal', ['#F2B705', '#C0C0C8', '#FF4B6E', '#5BC8F5', '#7C5CFA'], { medalla: true }],
    },
    zapatos: { sube: 'botines' },
    // (sin gorra: chocaba con su visera)
    extras: { sube: ['lentes-sol', 'corona', 'collar'], baja: ['barro', 'manchas', 'chicle', 'nido'] },
    botarga: 'fideo',
    nombres: { botarga: 'Botarga de Fideo' },
  });

  const api = { piezas, geo };
  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = api;
  else ((global.Juego = global.Juego || {}).piezasDe = global.Juego.piezasDe || {}).jefa = api;
})(globalThis);
