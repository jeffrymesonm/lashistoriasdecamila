// personajes/senor-fideos/piezas.js — piezas de glow-up y glow-down del señor de los fideos, hechas con el vestuario
// compartido (piezas/vestuario.js) a la medida de su cuerpo de la serie.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const V = enNode ? require('../../piezas/vestuario.js') : global.Juego.piezas.vestuario;

  // Su cuerpo, en el espacio de su dibujo (medido con herramientas/medir-cuerpo.mjs). Brazos de un solo tramo.
  const geo = {
    piel: '#e0a47a',
    cara: { cx: 540, cy: 860, rx: 136, ry: 148 },
    ojosY: 852,
    bocaY: 984,
    cuelloY: 1060,
    hombros: { y: 1080, izq: 398, der: 682 },
    brazos: { izq: [[398, 1080], [385, 1199], [372, 1318]], der: [[682, 1080], [695, 1199], [708, 1318]], ancho: 70 },
    cintura: { y: 1400, ancho: 330 },
    cadera: { ancho: 330 },
    piernas: { izq: 482, der: 598, ancho: 84, y1: 1650 },
    pies: { izq: [474, 1676], der: [606, 1676], rx: 70, ry: 26 },
  };

  const CANAS = ['#adb5bd', '#FFFFFF', '#3B2620', '#1C1410', '#D9A441', '#5BC8F5'];
  const piezas = V.crearPiezas(geo, {
    peloColores: CANAS,
    pelo: { sube: ['corto', 'copete'], baja: ['electrocutado', 'escoba'] },
    ropa: {
      sube: [
        ['guayabera', 'guayabera', ['#FFFFFF', '#9AD6F2', '#A8E0C5', '#F5D26B', '#F4A6C0']],
        ['traje-gris', 'traje', ['#4A4A5A', '#1C1410', '#3C78D8', '#8E2B4A', '#FFFFFF'], { corbata: 'corbata', colorCorbata: '#E03131' }],
      ],
      baja: ['pijama-barro', 'remendada'],
      lujo: ['traje-chef', 'Traje de chef', 'chaqueta-chef', ['#FFFFFF', '#FFF3D6', '#F4A6C0', '#9AD6F2', '#1C1410']],
    },
    zapatos: { sube: 'botines' },
    // (sin gorra: ya lleva su gorro de chef)
    extras: { sube: ['lentes-sol', 'mono-corbata', 'cadena'], baja: ['barro', 'manchas', 'chicle', 'nido'] },
    botarga: 'fideos',
    nombres: { 'traje-gris': 'Traje', botarga: 'Botarga de vaso de fideos' },
  });

  const api = { piezas, geo };
  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = api;
  else ((global.Juego = global.Juego || {}).piezasDe = global.Juego.piezasDe || {})['senor-fideos'] = api;
})(globalThis);
