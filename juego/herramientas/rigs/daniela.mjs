// Receta de Daniela ("Dani"): de qué parte de su dibujo en la serie sale cada capa del juego.
// Fuente: Día 15 (rizos en cola alta con moño blanco, perlas, blusa coral de lunares, jeans, tenis blancos, anillo).
// Sin su carpeta "BODA DANI" (lleva textos y no es parte de su look).
const SERIE = 'C:/Users/jeffr/OneDrive/Desktop/Series tiktok/Camila';

export default {
  id: 'daniela',
  escena: `${SERIE}/camila-ep15/compositions/scene.html`,
  raiz: '#k-dani',
  piel: '#cd8552',
  quitar: ['#k-dani-folder', '#k-dani-ringspk', '#k-dani-pencil', '#k-dani-phone', '#k-dani-sash'],
  capas: {
    // #k-dani-head: 1 cola (con el moño), 2 pelo de atrás, orejas, perlas, cara, flequillo y rizos, rubor, lunar, nariz
    mono: ['#k-dani-puff > :nth-child(n+7)'],
    'pelo-atras': ['#k-dani-puff', '#k-dani-head > path:nth-of-type(1)'],
    flequillo: [
      '#k-dani-head > path:nth-of-type(2)', '#k-dani-head > path:nth-of-type(3)', '#k-dani-head > path:nth-of-type(4)',
      '#k-dani-head > g:nth-of-type(7)', '#k-dani-head > g:nth-of-type(8)', '#k-dani-head > g:nth-of-type(9)',
    ],
    cabeza: ['#k-dani-head'],
    zapatos: ['#k-dani-shoes'],
    ropa: ['#k-dani-torso', '#k-dani-legs'],
    // las mangas de globo se dibujan encima del brazo (como en la serie)
    mangas: ['#k-dani-armL > g:not(#k-dani-foreL)', '#k-dani-armR > g:not(#k-dani-foreR)'],
    manos: ['#k-dani-armL', '#k-dani-armR'],
    cuerpo: ['#k-dani > rect', '#k-dani > path'],
  },
  // Piel debajo de la ropa: la silueta de la blusa y de los jeans.
  // (solo la blusa: las piernas de piel las pone el vestuario)
  pielDe: ['#k-dani-torso > path:nth-child(1)'],
  retrato: { viewBox: '300 430 480 610', capas: ['pelo-atras', 'mono', 'cabeza', 'flequillo', 'cara'], cara: { ojos: 'normales', boca: 'sonrisa', cejas: 'normales' } },
  caras: {
    ojos: {
      normales: '#k-dani-eyes-n',
      felices: '#k-dani-eyes-h',
      sorpresa: '#k-dani-eyes-w',
      inspectora: '#k-dani-eyes-s',
      corazones: '#k-dani-eyes-heart',
      guino: '#k-dani-eyes-wink',
    },
    bocas: { sonrisa: '#k-dani-m-smile', o: '#k-dani-m-o', carcajada: '#k-dani-m-grin', picara: '#k-dani-m-smirk', seria: '#k-dani-m-flat' },
    cejas: { normales: '#k-dani-brows', arriba: '#k-dani-brows-up', picara: '#k-dani-brows-sly', enojo: '#k-dani-brows-mad' },
  },
};
