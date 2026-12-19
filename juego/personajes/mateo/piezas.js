// personajes/mateo/piezas.js — piezas de glow-up y glow-down de Mateo, hechas con el vestuario compartido
// (piezas/vestuario.js) a la medida de su cuerpo de la serie.
(function (global) {
  'use strict';
  const enNode = typeof require === 'function';
  const V = enNode ? require('../../piezas/vestuario.js') : global.Juego.piezas.vestuario;

  // Su cuerpo, en el espacio de su dibujo (escalado ×1,42 desde el suyo; medido con herramientas/medir-cuerpo.mjs).
  const geo = {
    piel: '#a86b45',
    cara: { cx: 540, cy: 851, rx: 108, ry: 114 },
    ojosY: 848,
    bocaY: 924,
    cuelloY: 1010,
    hombros: { y: 1035, izq: 409, der: 671 },
    brazos: { izq: [[409, 1035], [375, 1186], [395, 1311]], der: [[671, 1035], [705, 1186], [685, 1311]], ancho: 52 },
    cintura: { y: 1340, ancho: 290 },
    cadera: { ancho: 300 },
    piernas: { izq: 492, der: 589, ancho: 84, y1: 1655 },
    pies: { izq: [472, 1677], der: [608, 1677], rx: 58, ry: 22 },
  };

  const PELO = ['#262626', '#4A2F23', '#7A4B2A', '#D9A441', '#B5442B', '#5BC8F5'];
  const piezas = V.crearPiezas(geo, {
    peloColores: PELO,
    pelo: { sube: ['copete', 'corto'], baja: ['electrocutado', 'escoba'] },
    ropa: {
      sube: [['camisa-elegante', 'camisa-elegante', ['#FFFFFF', '#5BC8F5', '#FF8FAB', '#2FB57E', '#FFCE2E']], ['deportivo', 'deportivo', V.VIVOS]],
      baja: ['pijama-barro', 'remendada'],
      lujo: ['traje', 'Traje de la boda', 'traje', V.ELEGANTE, { corbata: 'corbata', colorCorbata: '#E03131' }],
    },
    zapatos: { sube: 'botines' },
    extras: { sube: ['lentes-sol', 'gorra', 'mono-corbata'], baja: ['barro', 'manchas', 'chicle', 'nido'] },
    botarga: 'fideo',
    nombres: { botarga: 'Botarga de Fideo' },
  });

  const api = { piezas, geo };
  if (enNode && typeof module !== 'undefined' && module.exports) module.exports = api;
  else ((global.Juego = global.Juego || {}).piezasDe = global.Juego.piezasDe || {}).mateo = api;
})(globalThis);
