// Receta del señor de los fideos: de qué parte de su dibujo en la serie sale cada capa del juego.
// Fuente: Extra 17 (gorro de papel, bigote, pelo gris de los lados, camisa roja, delantal blanco, pantalón gris).
// Empieza con sus tenis nuevos (los que le compró a Camila el Día 11). El 🍜 del delantal (un <text>) no entra.
const SERIE = 'C:/Users/jeffr/OneDrive/Desktop/Series tiktok/Camila';
const CABEZA = '#k-sen-bob > g:last-child';

export default {
  id: 'senor-fideos',
  escena: `${SERIE}/camila-extra17-cupido/compositions/scene.html`,
  raiz: '#k-sen',
  piel: '#e0a47a',
  // más margen: los palillos de la botarga se salían del lienzo
  margen: 70,
  quitar: ['#k-sen-oldL', '#k-sen-oldR', '#k-sen-cup', '#k-sen-finger', '#k-s-blush'],
  mostrar: ['#k-sen-newL', '#k-sen-newR'],
  capas: {
    zapatos: ['#k-sen-newL', '#k-sen-newR'],
    // en la cabeza, los path son: 1 pelo gris de los lados, 2 cejas, 3 bigote, 4-5 bocas, 6 gorro
    gorro: [`${CABEZA} > path:nth-of-type(6)`, `${CABEZA} > rect`],
    flequillo: [`${CABEZA} > path:nth-of-type(1)`],
    cabeza: [CABEZA],
    // camisa roja con mangas largas (las líneas de los brazos), delantal, cuello, bolsillo y pantalón gris
    ropa: ['#k-sen-legL > rect', '#k-sen-legR > rect', '#k-sen-bob > path', '#k-sen-bob > rect:nth-of-type(2)', '#k-sen-armR > line', '#k-sen-armL > line'],
    manos: ['#k-sen-armR', '#k-sen-armL'],
    cuerpo: ['#k-sen-bob > rect:nth-of-type(1)'],
  },
  // (camisa y brazos: las piernas de piel las pone el vestuario)
  pielDe: ['#k-sen-bob > path:nth-of-type(1)', '#k-sen-armR > line', '#k-sen-armL > line'],
  retrato: { viewBox: '350 545 380 380', capas: ['cabeza', 'flequillo', 'cara', 'gorro'], cara: { ojos: 'normales', boca: 'sonrisa', cejas: 'normales' } },
  caras: {
    ojos: { normales: '#k-s-eyes', sorpresa: '#k-s-eyes-w', felices: '#k-s-eyes-h', corazones: '#k-s-eyes-heart' },
    bocas: { normal: '#k-s-m', o: '#k-s-mo', sonrisa: '#k-s-ms' },
    cejas: { normales: `${CABEZA} > path:nth-of-type(2)` },
  },
};
