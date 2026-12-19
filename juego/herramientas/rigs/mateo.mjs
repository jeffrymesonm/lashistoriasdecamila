// Receta de Mateo: de qué parte de su dibujo en la serie sale cada capa del juego.
// Fuente: Día 23 (suéter mostaza, reloj, jeans azul marino, tenis rojos; sin botas ni banda). Dibujado en su propio
// espacio y escalado ×1,42 por un grupo envoltorio: la herramienta compone esa escala en cada trazo.
const SERIE = 'C:/Users/jeffr/OneDrive/Desktop/Series tiktok/Camila';

export default {
  id: 'mateo',
  escena: `${SERIE}/camila-ep23/compositions/scene.html`,
  raiz: '#k-boy-pos',
  piel: '#a86b45',
  quitar: ['#k-boy-boots', '#k-boy-band', '#k-bootspk', '#k-boy-tspk', '#k-boy-wspk', '#k-boy-sweat', '#k-boy-blush'],
  capas: {
    // hijos de #k-boy-lean (ya sin las botas): 1-3 jeans, 4-6 tenis y suela, 7-12 suéter, 13-14 brazos, rect cuello
    zapatos: ['#k-boy-lean > path:nth-child(4)', '#k-boy-lean > path:nth-child(5)', '#k-boy-lean > path:nth-child(6)'],
    reloj: ['#k-boy-watch'],
    manos: ['#k-boy-foreL > circle', '#k-boy-foreR > circle'],
    cuerpo: ['#k-boy-lean > rect:last-of-type'],
    ropa: ['#k-boy-lean > path', '#k-boy-lean > rect:first-of-type', '#k-boy-armL', '#k-boy-armR'],
    'pelo-frente': ['#k-boy-head > g:nth-of-type(1)', '#k-boy-head > g:nth-of-type(2)', '#k-boy-head > g:nth-of-type(3)'],
    cabeza: ['#k-boy-head'],
  },
  // Piel debajo de la ropa: el torso del suéter y los brazos (líneas) del color de piel.
  pielDe: ['#k-boy-lean > path:nth-child(7)', '#k-boy-armL > line', '#k-boy-foreL > line', '#k-boy-armR > line', '#k-boy-foreR > line'],
  retrato: { viewBox: '375 630 330 330', capas: ['cabeza', 'cara', 'pelo-frente'], cara: { ojos: 'normales', boca: 'sonrisa', cejas: 'normales' } },
  caras: {
    ojos: {
      normales: ['#k-boy-eyeL', '#k-boy-eyeR'],
      guino: ['#k-boy-eyeL', '#k-boy-wink'],
      felices: '#k-boy-eyes-h',
      dolor: '#k-boy-eyes-p',
    },
    bocas: { sonrisa: '#k-boy-smile', o: '#k-boy-mo', dolor: '#k-boy-mp' },
    cejas: { normales: ['#k-boy-browL', '#k-boy-browR'] },
  },
};
