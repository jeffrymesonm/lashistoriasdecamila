// fixture.js — catálogo mínimo con la forma de `Catalogo` para probar la lógica sin depender del arte real.
const dibujar = () => ({});
const pieza = (id, ranura, colores, extra = {}) => ({ id, ranura, nombre: id, colores, dibujar, ...extra });

const sube = { rumbo: 'sube' };
const baja = { rumbo: 'baja' };

module.exports = {
  personaje: { id: 'camila', nombre: 'Camila' },
  viewBox: '0 0 10 10',
  colorSube: true,
  fijos: { cuerpo: () => '', manos: () => '' },
  caraAutomatica: null,
  ranuras: [
    { id: 'pelo', peso: 20, original: 'p-orig', recorte: '0 0 10 10' },
    { id: 'ropa', peso: 20, original: 'r-orig', recorte: '0 0 10 10' },
    { id: 'zapatos', peso: 10, original: 'z-orig', recorte: '0 0 10 10' },
    { id: 'unas', peso: 10, original: 'u-orig', recorte: '0 0 10 10' },
    { id: 'lentes', peso: 15, original: 'l-orig', recorte: '0 0 10 10' },
    { id: 'ojos', peso: 10, original: 'o-orig', recorte: '0 0 10 10' },
    { id: 'extras', peso: 15, original: ['pecas'], recorte: '0 0 10 10' },
  ],
  pestanas: [
    { id: 'pelo', nombre: 'Pelo', ranuras: ['pelo'] },
    { id: 'ropa', nombre: 'Ropa', ranuras: ['ropa', 'zapatos'] },
    { id: 'unas', nombre: 'Uñas', ranuras: ['unas'] },
    { id: 'lentes', nombre: 'Lentes', ranuras: ['lentes', 'ojos'] },
    { id: 'extras', nombre: 'Extras', ranuras: ['extras'] },
  ],
  piezas: [
    pieza('p-orig', 'pelo', ['#111111', '#222222', '#333333']),
    pieza('p-alt', 'pelo', ['#111111', '#222222'], sube),
    pieza('p-baja', 'pelo', ['#111111'], baja),
    pieza('r-orig', 'ropa', ['#aaaaaa', '#bbbbbb']),
    pieza('r-alt', 'ropa', ['#aaaaaa'], sube),
    pieza('r-baja', 'ropa', ['#aaaaaa'], baja),
    pieza('r-vip', 'ropa', ['#ffffff'], { especial: true, ...sube }),
    pieza('z-orig', 'zapatos', null),
    pieza('z-alt', 'zapatos', null, sube),
    pieza('u-orig', 'unas', ['natural', '#ff0000']),
    pieza('u-alt', 'unas', ['natural', '#ff0000'], sube),
    pieza('l-orig', 'lentes', null),
    pieza('l-alt', 'lentes', null, sube),
    pieza('o-orig', 'ojos', ['#663300', '#0066ff']),
    pieza('pecas', 'extras', null, { alQuitar: 'sube' }),
    pieza('lazo', 'extras', ['#ff00ff', '#00ffff'], sube),
    pieza('barro', 'extras', null, baja),
  ],
};
