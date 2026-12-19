// colores.js — nombre en español de cada color de las paletas, para leerlo en voz alta (aria-label) en vez de "#FF4B6E".
(function (global) {
  'use strict';

  const NOMBRES = {
    natural: 'Natural',
    '#3B2620': 'Castaño oscuro', '#1C1410': 'Negro', '#7A4B2A': 'Castaño', '#D9A441': 'Rubio', '#B5442B': 'Cobrizo',
    '#7C5CFA': 'Morado', '#8F87A8': 'Lila grisáceo', '#E5667F': 'Rosa fuerte', '#6CBFE8': 'Celeste', '#E9B93A': 'Mostaza',
    '#7CBF8E': 'Verde salvia', '#4A4A5A': 'Gris oscuro', '#FF6B6B': 'Coral', '#5BC8F5': 'Azul cielo', '#FFCE2E': 'Amarillo',
    '#6FBF73': 'Verde hoja', '#FF8FAB': 'Rosa', '#FF4B6E': 'Fresa', '#2FB57E': 'Verde esmeralda', '#C0C0C8': 'Plateado',
    '#4A2F23': 'Café oscuro', '#B5772F': 'Ámbar', '#3E8E5A': 'Verde oscuro', '#3C78D8': 'Azul', '#7A8793': 'Gris azulado',
    '#F4A6C0': 'Rosa pastel', '#B8A6F0': 'Lavanda', '#9AD6F2': 'Azul pastel', '#A8E0C5': 'Menta', '#F5D26B': 'Amarillo pastel',
    '#F59A9A': 'Salmón', '#FFFFFF': 'Blanco', '#B9A4EA': 'Lila', '#F28FA8': 'Rosa chicle', '#86C5A3': 'Verde agua',
    '#7FC8F0': 'Celeste claro', '#E8B84A': 'Miel', '#8E2B4A': 'Vino', '#FFF3D6': 'Marfil', '#FFE3EE': 'Rosa claro',
    '#F0DDBB': 'Beige', '#E8E0FF': 'Lila claro', '#DDF1FB': 'Azul hielo', '#F2B705': 'Dorado', '#8D7B68': 'Café grisáceo',
    '#6B8E23': 'Verde oliva', '#A0522D': 'Siena', '#708090': 'Gris pizarra', '#B8860B': 'Ocre', '#E03131': 'Rojo',
    '#FF922B': 'Naranja', '#7A4E2D': 'Barro', '#5B3A1E': 'Tierra', '#556B2F': 'Musgo', '#3A2A20': 'Chocolate',
  };
  const porClave = new Map(Object.entries(NOMBRES).map(([c, n]) => [c.toUpperCase(), n]));

  function nombreColor(color) {
    const nombre = porClave.get(String(color).toUpperCase());
    if (!nombre) throw new Error(`color sin nombre: ${color}`);
    return nombre;
  }

  // Los personajes agregan los nombres de sus colores nuevos.
  function agregarNombres(mapa) {
    for (const [c, n] of Object.entries(mapa)) porClave.set(c.toUpperCase(), n);
  }

  const api = { nombreColor, agregarNombres };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    (global.Juego = global.Juego || {}).colores = api;
  }
})(globalThis);
