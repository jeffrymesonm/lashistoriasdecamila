// Receta de la jefa de DEPORTES RAYO: de qué parte de su dibujo en la serie sale cada capa del juego.
// Fuente: Extra 17 (visera turquesa con rayo, coleta, polo turquesa, leggings negros, tenis blancos, silbato).
// Su dibujo casi no tiene nombres: las partes se toman por posición. El gafete "JEFA" (un <text>) no entra.
const SERIE = 'C:/Users/jeffr/OneDrive/Desktop/Series tiktok/Camila';

export default {
  id: 'jefa',
  escena: `${SERIE}/camila-extra17-cupido/compositions/scene.html`,
  raiz: '#k-jefa',
  piel: '#c68b59',
  // más margen: el chongo y los picos de pelo se salían del lienzo
  margen: 70,
  // brazos alternativos (señalar, pulgar, cruzados), el gafete y el rubor oculto
  quitar: ['#k-j-point', '#k-j-thumb', '#k-j-cross', '#k-jefa > rect:nth-of-type(2)', '#k-j-blush'],
  capas: {
    'pelo-atras': ['#k-j-pony', '#k-j-head > ellipse:nth-of-type(1)'],
    zapatos: ['#k-jefa > ellipse'],
    // hijos path de #k-jefa: 1 leggings, 2 polo, 3 cuello, 4 rayo, 5 cordón del silbato
    silbato: ['#k-j-wh-body', '#k-jefa > path:nth-of-type(5)'],
    ropa: ['#k-jefa > path'],
    // la manguita del polo va encima del brazo (como en la serie)
    mangas: ['#k-j-armR > line:nth-of-type(3)', '#k-j-armL > line:nth-of-type(3)'],
    manos: ['#k-j-armR', '#k-j-armL'],
    // flequillo y visera: encima de la cara, debajo de cejas y ojos
    flequillo: ['#k-j-head > path:nth-of-type(1)', '#k-j-head > path:nth-of-type(2)', '#k-j-head > path:nth-of-type(3)', '#k-j-head > path:nth-of-type(4)'],
    cabeza: ['#k-j-head'],
    cuerpo: ['#k-jefa > rect'],
  },
  // (solo el polo: las piernas de piel las pone el vestuario)
  pielDe: ['#k-jefa > path:nth-of-type(2)'],
  retrato: { viewBox: '350 670 380 380', capas: ['pelo-atras', 'cabeza', 'flequillo', 'cara'], cara: { ojos: 'normales', boca: 'seria', cejas: 'normales' } },
  carasDescartadas: ['#k-j-m-whistle'],
  caras: {
    ojos: { normales: '#k-j-eyes', felices: '#k-j-eyes-happy', sorpresa: '#k-j-eyes-wide', corazones: '#k-j-eyes-heart' },
    bocas: { seria: '#k-j-m-flat', sonrisa: '#k-j-m-smile' },
    cejas: { normales: ['#k-j-browL', '#k-j-browR'] },
  },
};
