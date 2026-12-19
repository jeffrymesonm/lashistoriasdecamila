// Receta de Sebastián ("Sebas"), el novio de Daniela: de qué parte de su dibujo en la serie sale cada capa.
// Fuente: Extra 24 (rubio peinado de lado, ojos verdes, camisa azul cielo arremangada, pantalón caqui, cinturón,
// zapatos cafés; muy alto). Su dibujo lo arma camila-extra24-daniela/build/sebastian.mjs.
const SERIE = 'C:/Users/jeffr/OneDrive/Desktop/Series tiktok/Camila';

export default {
  id: 'sebastian',
  escena: `${SERIE}/camila-extra24-daniela/compositions/scene.html`,
  raiz: '#k-seba',
  piel: '#f5cfaa',
  // más margen arriba: es tan alto que los peinados de picos se salían del lienzo
  margen: 110,
  quitar: ['#k-seba-bump', '#k-seba-stars'],
  capas: {
    // en cada pierna: 1-3 pantalón, 4-7 zapato
    zapatos: ['#k-seba-legR > path:nth-child(n+4)', '#k-seba-legL > path:nth-child(n+4)'],
    // los puños arremangados van encima del antebrazo
    mangas: ['#k-seba-foreR > g', '#k-seba-foreL > g'],
    manos: ['#k-seba-foreR', '#k-seba-foreL'],
    ropa: ['#k-seba-legR', '#k-seba-legL', '#k-seba-pelvis', '#k-seba-torso', '#k-seba-armR', '#k-seba-armL'],
    // el pelo va encima de la cara pero debajo de cejas y ojos (como en la serie)
    flequillo: ['#k-seba-hair'],
    cabeza: ['#k-seba-head'],
    cuerpo: ['#k-seba > path'],
  },
  // Piel debajo de la ropa: camisa, pantalón y las mangas (líneas) del color de piel.
  pielDe: [
    '#k-seba-torso > path:nth-child(1)',
    '#k-seba-armR > line', '#k-seba-armL > line',
  ],
  retrato: { viewBox: '360 180 360 360', capas: ['cabeza', 'flequillo', 'cara'], cara: { ojos: 'normales', boca: 'sonrisa', cejas: 'normales' } },
  caras: {
    ojos: {
      normales: '#k-seba-eyes-n',
      mirando: '#k-seba-eyes-l',
      pensando: '#k-seba-eyes-up',
      wow: '#k-seba-eyes-w',
      felices: '#k-seba-eyes-h',
      cerrados: '#k-seba-eyes-c',
      dolor: '#k-seba-eyes-x',
    },
    bocas: { sonrisa: '#k-seba-m-smile', carcajada: '#k-seba-m-grin', habla: '#k-seba-m-talk', o: '#k-seba-m-o', auch: '#k-seba-m-ouch', hmm: '#k-seba-m-hmm' },
    cejas: { normales: '#k-seba-brows', arriba: '#k-seba-brows-up', pensando: '#k-seba-brows-think', preocupado: '#k-seba-brows-worry', serio: '#k-seba-brows-serious' },
  },
};
