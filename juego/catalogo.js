// catalogo.js — ranuras, pestañas y piezas de Camila. Ensambla las piezas de piezas/*.js.
(function (global) {
  'use strict';
  const antes = typeof require === 'function' ? require('./piezas/antes.js') : global.Juego.piezas.antes;
  const pelo = typeof require === 'function' ? require('./piezas/pelo.js') : global.Juego.piezas.pelo;
  const ropa = typeof require === 'function' ? require('./piezas/ropa.js') : global.Juego.piezas.ropa;
  const detalles = typeof require === 'function' ? require('./piezas/unas-lentes-ojos.js') : global.Juego.piezas.unasLentesOjos;
  const extras = typeof require === 'function' ? require('./piezas/extras.js') : global.Juego.piezas.extras;
  const base = typeof require === 'function' ? require('./piezas/base.js') : global.Juego.piezas.base;
  const caras = typeof require === 'function' ? require('./piezas/caras.js') : global.Juego.piezas.caras;
  const glowDown = typeof require === 'function' ? require('./piezas/glow-down.js') : global.Juego.piezas.glowDown;

  // Todas las alternativas de la versión 1 son de glow-up; quitar cualquiera de los cuatro extras del "antes" también sube.
  const conRumbo = (p) => (p.rumbo ? p : { ...p, rumbo: 'sube' });
  const QUITAR_SUBE = ['pecas', 'ojeras', 'curita', 'pajarito'];
  const originales = antes.piezas.map((p) => (QUITAR_SUBE.includes(p.id) ? { ...p, alQuitar: 'sube' } : p));

  // Capas que dibujan las piezas, de atrás hacia adelante. El cuerpo y las manos (fijos) se intercalan en camila.js.
  const CAPAS = ['pelo-atras', 'zapatos', 'ropa', 'pelo-medio', 'mangas', 'flequillo', 'cara', 'unas', 'pelo-frente', 'lentes', 'extras'];

  const catalogo = {
    personaje: { id: 'camila', nombre: 'Camila' },
    viewBox: '0 0 560 1280',
    // regla de la versión 1: en Camila, cambiarle solo el color a su pieza "antes" ya cuenta como glow-up
    colorSube: true,
    fijos: { cuerpo: base.cuerpo, manos: base.manos },
    caraAutomatica: caras.CARA_AUTOMATICA,
    ranuras: [
      { id: 'pelo', peso: 20, original: 'mono-lapiz', recorte: '60 20 440 620' },
      { id: 'ropa', peso: 20, original: 'hoodie-nubes', recorte: '20 520 520 700' },
      { id: 'zapatos', peso: 10, original: 'pantufla-conejo', recorte: '60 1100 440 170' },
      { id: 'unas', peso: 10, original: 'cortas', recorte: '30 850 100 140' },
      { id: 'lentes', peso: 15, original: 'redondos-cinta', recorte: '120 330 320 130' },
      { id: 'ojos', peso: 10, original: 'ojos', recorte: '150 340 260 110' },
      { id: 'cara', peso: 0, original: 'auto', recorte: '130 290 300 260' },
      { id: 'extras', peso: 15, original: ['pecas', 'ojeras', 'curita', 'pajarito'], recorte: '60 20 440 640' },
    ],
    pestanas: [
      { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
      { id: 'cara', nombre: 'Cara', ranuras: ['cara'] },
      { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
      { id: 'unas', nombre: 'Uñas', ranuras: ['unas'] },
      { id: 'lentes', nombre: 'Lentes', ranuras: ['lentes', 'ojos'] },
      { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
    ],
    piezas: [...originales, ...caras.piezas, ...[...pelo.piezas, ...ropa.piezas, ...detalles.piezas, ...extras.piezas].map(conRumbo), ...glowDown.piezas],
  };

  const piezasDe = (cat, ranuraId) => cat.piezas.filter((p) => p.ranura === ranuraId);

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { catalogo, piezasDe, CAPAS };
  } else {
    const J = (global.Juego = global.Juego || {});
    J.catalogo = catalogo;
    J.piezasDe = piezasDe;
    J.CAPAS = CAPAS;
  }
})(globalThis);
