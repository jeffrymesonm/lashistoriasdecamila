// recetas.mjs — de qué parte de cada dibujo de la serie sale cada pieza de los muñecos y los fondos de los juegos.
// partes: en orden de dibujo no importa (se respeta el de la serie); cada trazo va a la primera parte cuyo selector lo contiene.
// piv: punto de giro [elemento, x, y] en las unidades de ese elemento (los mismos svgOrigin de los videos).
import os from 'node:os';
import path from 'node:path';

export const SERIE = path.join(os.homedir(), 'OneDrive/Desktop/Series tiktok/Camila');

const brazos = (p, cuello = 1040) => ({
  antebrazoR: { sel: [`#${p}foreR`], padre: 'brazoR', piv: [`#${p}foreR`, 345, 1215] },
  brazoR: { sel: [`#${p}armR`], piv: [`#${p}armR`, 372, 1068] },
  antebrazoL: { sel: [`#${p}foreL`], padre: 'brazoL', piv: [`#${p}foreL`, 735, 1215] },
  brazoL: { sel: [`#${p}armL`], piv: [`#${p}armL`, 708, 1068] },
  _cuello: cuello,
});
const { _cuello, ...BR_CAMI } = brazos('k-');
const { _cuello: _c2, ...BR_VALE } = brazos('v-');
const { _cuello: _c3, ...BR_DANI } = brazos('k-dani-');

const PARTES_CAMI = {
  ...BR_CAMI,
  piernas: { sel: ['#k-legs-dulce', '#k-legs-sport', '#k-legs-gown'] },
  peloAtras: { sel: ['#k-hairback'], padre: 'cabeza', piv: ['#k-hairback', 540, 1040] },
  mechones: { sel: ['#k-locks'], padre: 'cabeza', piv: ['#k-locks', 540, 1040] },
  lentes: { sel: ['#k-newgl'], padre: 'cabeza', piv: ['#k-head', 540, 1040] },
  cabeza: { sel: ['#k-head'], piv: ['#k-head', 540, 1040] },
};
const CARAS_CAMI = {
  normal: ['#k-browL', '#k-browR', '#k-eyes-wide', '#k-m-smile'],
  feliz: ['#k-browL', '#k-browR', '#k-eyes-happy', '#k-m-smile'],
  susto: ['#k-browL', '#k-browR', '#k-eyes-wide', '#k-m-o', '#k-sweat'],
  dolor: ['#k-browL', '#k-browR', '#k-eyes-pain', '#k-m-pain'],
  enojo: ['#k-eyes-angry', '#k-m-angry'],
};
const OCULTAS_CAMI = ['#k-eyes-tired', '#k-m-tired', '#k-sparkles', '#k-hearts', '#k-glspk', '#k-phone', '#k-bird-pocket', '#k-blink', '#k-badge-ring'];

// En los videos el brazo L de Mateo es el del lado izquierdo de la pantalla; aquí brazoR es siempre ese lado.
const PARTES_BOY = {
  antebrazoR: { sel: ['#k-boy-foreL'], padre: 'brazoR', piv: ['#k-boy-foreL', 604, 932] },
  brazoR: { sel: ['#k-boy-armL'], piv: ['#k-boy-armL', 628, 826] },
  antebrazoL: { sel: ['#k-boy-foreR'], padre: 'brazoL', piv: ['#k-boy-foreR', 836, 932] },
  brazoL: { sel: ['#k-boy-armR'], piv: ['#k-boy-armR', 812, 826] },
  cabeza: { sel: ['#k-boy-head'], piv: ['#k-boy-head', 720, 790] },
};
const CARAS_BOY = {
  normal: ['#k-boy-browL', '#k-boy-browR', '#k-boy-eyeL', '#k-boy-eyeR', '#k-boy-smile'],
  feliz: ['#k-boy-browL', '#k-boy-browR', '#k-boy-eyes-h', '#k-boy-smile'],
  susto: ['#k-boy-browL', '#k-boy-browR', '#k-boy-eyeL', '#k-boy-eyeR', '#k-boy-mo'],
  dolor: ['#k-boy-browL', '#k-boy-browR', '#k-boy-eyes-p', '#k-boy-mp'],
};

const PARTES_VALE = {
  ...BR_VALE,
  peloAtras: { sel: ['#k-vale > path:first-child'], padre: 'cabeza', piv: ['#k-vale', 540, 1030] },
  piernas: { sel: ['#v-legs'] },
  cabeza: { sel: ['#v-head'], piv: ['#v-head', 540, 1030] },
};
const CARAS_VALE = {
  normal: ['#v-browL', '#v-browR', '#v-eyes-smug', '#v-lips'],
  sospecha: ['#v-browL', '#v-browR', '#v-eyes-squint', '#v-m-mad'],
  sorpresa: ['#v-browL', '#v-browR', '#v-eyes-w', '#v-m-o'],
  risa: ['#v-browL', '#v-browR', '#v-eyes-happy', '#v-m-laugh'],
  llanto: ['#v-brows-sad', '#v-eyes-puppy', '#v-m-wail', '#v-tears-sm'],
  triste: ['#v-brows-sad', '#v-eyes-puppy', '#v-m-pout'],
};
const OCULTAS_VALE = ['#v-flspk', '#v-nailspk', '#v-dropper', '#v-selfie', '#v-finger', '#v-phone', '#v-hanky', '#v-spag', '#v-halo', '#k-vspk'];

export const MUNECOS = [
  { id: 'camila-uniforme', escena: 'camila-ep20', raiz: '#k-cami', partes: PARTES_CAMI, caras: CARAS_CAMI,
    ver: ['#k-legs-sport', '#k-top-sport'], ocultar: [...OCULTAS_CAMI, '#k-legs-dulce', '#k-top-dulce', '.k-cuff'],
    pintar: [['#k-armR > .k-slv, #k-armL > .k-slv', 'stroke', '#20c997'], ['#k-foreR .k-slv, #k-foreL .k-slv', 'stroke', '#e9b590']] },
  { id: 'camila-dulce', escena: 'camila-ep21', raiz: '#k-cami', partes: PARTES_CAMI, caras: CARAS_CAMI, ver: [], ocultar: OCULTAS_CAMI },
  { id: 'camila-rosa', escena: 'camila-ep22-parte1', raiz: '#k-cami', partes: PARTES_CAMI, caras: CARAS_CAMI, ver: ['#k-legs-gown', '#k-top-gown'], ocultar: [...OCULTAS_CAMI, '#k-gownspk', '#k-legs-dulce', '#k-top-dulce', '#k-pk-dulce', '.k-cuff'],
    pintar: [['.k-slv', 'stroke', '#e9b590']] },
  { id: 'camila-boda', boda: 'camila', raiz: '#k-cami', partes: PARTES_CAMI,
    caras: {
      normal: ['#e-m1-u', '#k-browL', '#k-browR', '#k-eyes-wide', '#k-m-smile'],
      feliz: ['#e-m1-u', '#k-browL', '#k-browR', '#k-eyes-happy', '#k-m-smile'],
      susto: ['#e-m1-u', '#k-browL', '#k-browR', '#k-eyes-wide', '#k-m-o'],
      dolor: ['#k-browL', '#k-browR', '#k-eyes-pain', '#k-m-pain'],
    },
    ver: ['#k-legs-gown', '#k-top-gown', '#k27-hb-corona', '#k27-ht-corona', '#k27-hf-corona'],
    ocultar: ['#k-m-tired', '#k-sparkles', '#k-hearts', '#k-glspk', '#k-gownspk', '#b-ramo-c', '#k-legs-dulce', '#k-top-dulce', '#k-pk-dulce', '#k-badge-ring', '#b-mancha', '#b-mancha2', '#k24-sash'] },
  { id: 'mateo-botas', escena: 'camila-ep20', raiz: '#k-boy', escala: 1.42, ancla: [720], partes: PARTES_BOY, caras: CARAS_BOY, ver: [], ocultar: ['#k-boy-wspk', '#k-boy-tspk', '#k-bootspk'] },
  { id: 'mateo', escena: 'camila-ep20', raiz: '#k-boy', escala: 1.42, ancla: [720], partes: PARTES_BOY, caras: CARAS_BOY, ver: [], ocultar: ['#k-boy-wspk', '#k-boy-tspk', '#k-bootspk', '#k-boy-boots', '#k-boy-band'] },
  { id: 'mateo-boda', boda: 'mateo', raiz: '#k-boy', escala: 1.42, ancla: [720], partes: PARTES_BOY, caras: CARAS_BOY, ver: [], ocultar: [] },
  { id: 'valeria', escena: 'camila-ep21', raiz: '#k-vale', partes: PARTES_VALE, caras: CARAS_VALE, ver: [], ocultar: OCULTAS_VALE },
  { id: 'valeria-boda', boda: 'vale', raiz: '#k-vale', partes: PARTES_VALE, caras: CARAS_VALE, ver: ['#b-vnovia', '#b-vtiara'], ocultar: [...OCULTAS_VALE, '#b-vsucia', '#b-vcrema'],
    pintar: [['.v-dr', 'fill', '#ffffff'], ['.v-ds', 'stroke', '#ced4da'], ['.v-dz', 'fill', '#ffffff']] },
  { id: 'daniela-boda', boda: 'dani', raiz: '#k-dani', partes: { ...BR_DANI, cabeza: { sel: ['#k-dani-head'], piv: ['#k-dani-head', 540, 1040] } },
    caras: { normal: ['#k-dani-brows', '#k-dani-eyes-n', '#k-dani-m-smile'], feliz: ['#k-dani-brows', '#k-dani-eyes-h', '#k-dani-m-grin'], susto: ['#k-dani-brows-up', '#k-dani-eyes-w', '#k-dani-m-o'] }, ver: [], ocultar: ['#k-dani-folder', '#k-dani-phone', '#k-dani-pencil', '#k-dani-ringspk'] },
  { id: 'fideo', boda: 'fideo', raiz: '#fd-s', ancla: [478, 1156],
    partes: {
      alaL: { sel: ['#fd-k-bb-wL'], piv: ['#fd-s', 446, 1150] },
      alaR: { sel: ['#fd-k-bb-wR'], piv: ['#fd-s', 510, 1150] },
    },
    caras: { normal: ['#fd-k-bb-eye'], susto: ['#fd-k-bb-eye2', '#fd-k-bb-sweat'], golpe: ['#fd25-x'] },
    // accesorios que se ganan jugando
    extras: { lentes: ['#fd-k-bb-gl'], optica: ['#fd25-gl'], maleta: ['#b-maleta'], ramo: ['#b-fdramo'], cojin: ['#b-cojin'] },
    ver: [], ocultar: ['#d29-fdt'] },
];

// Fondos: grupo de la escena → imagen WebP de 1080×1920 (o la zona que se diga), con sus letreros.
export const FONDOS = [
  { id: 'tienda', escena: 'camila-ep19', raiz: '#k-store', quitar: [] },
  { id: 'academia', escena: 'camila-ep20', raiz: '#k-acad', quitar: ['#k-cp1', '#k-cp2', '#k-acad-dim', '#k-spot'] },
  { id: 'despedida', escena: 'camila-ep21', raiz: '#k-party', quitar: [] },
  { id: 'boutique', escena: 'camila-ep22-parte1', raiz: '#k-shop', quitar: ['#k-ffloor'] },
  { id: 'cejas', escena: 'camila-ep26', raiz: '#k-salon', quitar: ['#k25-rack', '#k-neonspk'] },
  { id: 'parque', escena: 'camila-ep29', raiz: '#k-park', quitar: [] },
  { id: 'boda', lugar: 'salon', caja: [656, -80, 608, 1080] },
  { id: 'jardin', lugar: 'jardin', caja: [656, -80, 608, 1080] },
];
