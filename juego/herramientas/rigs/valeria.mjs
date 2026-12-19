// Receta de Valeria: de qué parte de su dibujo en la serie sale cada capa del juego.
// Fuente: Extra 23 (el cuerpo es el mismo desde el Extra 19). Inventario en la spec de la fase 2.
const SERIE = 'C:/Users/jeffr/OneDrive/Desktop/Series tiktok/Camila';

export default {
  id: 'valeria',
  escena: `${SERIE}/camila-extra23-valeria/compositions/scene.html`,
  raiz: '#k-vale',
  piel: '#f1c7a5',
  // Accesorios de escenas, ocultos en su look (los que tienen opacity 0 ya no se copian; estos se quitan por si acaso).
  quitar: ['[id^="x23-"]', '#v-dropper', '#v-selfie', '#v-finger', '#v-phone', '#v-hanky', '#v-spag', '#v-halo', '#v-flspk', '#v-nailspk', '#v-necklace', '#v-tears', '#v-tears-sm'],
  capas: {
    'pelo-atras': ['#k-vale > path:first-child'],
    zapatos: ['#v-legs > path:nth-child(3)', '#v-legs > path:nth-child(4)', '#v-legs > path:nth-child(5)'],
    // las mangas de globo van con el vestido, debajo de los brazos (en la serie el brazo se dibuja encima)
    ropa: ['#v-torso', '#v-armL > ellipse', '#v-armR > ellipse'],
    manos: ['#v-armL', '#v-armR'],
    flor: ['#v-flower'],
    // los mechones de los lados caen por delante del vestido y por detrás de los brazos
    'pelo-medio': ['#v-head > path:nth-of-type(6)', '#v-head > path:nth-of-type(7)'],
    'pelo-frente': ['#v-head > path:nth-of-type(4)', '#v-head > path:nth-of-type(5)'],
    cabeza: ['#v-head'],
    cuerpo: ['#v-legs', '#k-vale > rect'],
  },
  // La piel debajo de la ropa: la silueta del vestido, del color de piel.
  // (solo el corpiño: las piernas de piel las pone el vestuario, de la cintura a los tobillos)
  pielDe: ['#v-torso > path:nth-child(3)'],
  // Retrato para la tarjeta de la pantalla de escoger (herramientas/armar-retratos.mjs).
  retrato: { viewBox: '356 636 368 368', capas: ['pelo-atras', 'cabeza', 'cara', 'pelo-medio', 'pelo-frente', 'flor'], cara: { ojos: 'burlona', boca: 'burlona', cejas: 'normales' } },
  caras: {
    ojos: {
      burlona: '#v-eyes-smug',
      entrecerrados: '#v-eyes-squint',
      cerrados: '#v-eyes-closed',
      sorpresa: '#v-eyes-w',
      felices: '#v-eyes-happy',
      puchero: '#v-eyes-puppy',
      mirando: '#v-eyes-look',
    },
    bocas: {
      burlona: '#v-lips',
      risa: '#v-m-laugh',
      enojo: '#v-m-mad',
      dulce: '#v-m-sweet',
      o: '#v-m-o',
      llanto: '#v-m-wail',
      puchero: '#v-m-pout',
      hmm: '#v-m-hmm',
    },
    cejas: {
      normales: ['#v-browL', '#v-browR'],
      tristes: '#v-brows-sad',
    },
  },
};
