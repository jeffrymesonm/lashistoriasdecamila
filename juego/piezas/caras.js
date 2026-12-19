// piezas/caras.js — las expresiones de Camila (ranura "cara") y la pieza "Automática", que usan todos los personajes.
// Cada cara dibuja en la capa `cara` los ojos (data-ojos), las cejas (data-cejas) y la boca (data-boca).
// Modelo: las caras de los videos (camila-ep0: #k-eyes-tired|wide|angry|pain, #k-m-tired|o|angry|smile|pain|slurp),
// llevadas a la cara de la Camila del juego. El color de ojos sale de la ranura "ojos" del estado.
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;
  const { TINTA, PIEL, trazo } = G;

  const UMBRAL_AUTOMATICA = 40;
  const CEJAS = '#3B2620';
  const BOCA_OSCURA = '#5C1A1A';
  const { izq: OI, der: OD } = G.ojos;

  const colorDeOjos = (estado) => (estado && estado.piezas && estado.piezas.ojos ? estado.piezas.ojos.color : G.PALETA_OJOS[0]);
  const ojos = (contenido) => `<g data-ojos="1">${contenido}</g>`;
  const boca = (contenido) => `<g data-boca="1">${contenido}</g>`;
  const cejas = (izq, der) =>
    `<g data-cejas="1" fill="none" stroke="${CEJAS}" stroke-width="11" stroke-linecap="round"><path d="${izq}"/><path d="${der}"/></g>`;
  const par = (dibujarOjo) => dibujarOjo(OI.x, OI.y, 'izq') + dibujarOjo(OD.x, OD.y, 'der');

  // ───────────── ojos ─────────────
  // Cansados: párpados a medio cerrar (los de la versión 1).
  const ojoCansado = (color) => (cx, cy) => `<ellipse cx="${cx}" cy="${cy + 2}" rx="26" ry="18" fill="#FFFFFF" ${trazo(5)}/>
    <circle cx="${cx + 2}" cy="${cy + 6}" r="11.5" fill="${color}"/>
    <circle cx="${cx + 2}" cy="${cy + 6}" r="5.5" fill="${TINTA}"/>
    <circle cx="${cx + 6}" cy="${cy + 2}" r="3" fill="#FFFFFF"/>
    <path d="M${cx - 30} ${cy - 26} L${cx + 30} ${cy - 26} L${cx + 30} ${cy - 3} Q${cx} ${cy - 11} ${cx - 30} ${cy - 3} Z" fill="${PIEL}"/>
    <path d="M${cx - 29} ${cy - 3} Q${cx} ${cy - 11} ${cx + 29} ${cy - 3}" fill="none" ${trazo(6)}/><path d="M${cx - 22} ${cy - 11} Q${cx} ${cy - 18} ${cx + 22} ${cy - 11}" fill="none" stroke="${TINTA}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`;

  // Grandes y redondos, con brillo (sorpresa, decisión, sonrisa).
  const ojoGrande = (color) => (cx, cy) => `<ellipse cx="${cx}" cy="${cy - 2}" rx="29" ry="30" fill="#FFFFFF" ${trazo(5)}/>
    <circle cx="${cx + 2}" cy="${cy}" r="13" fill="${color}"/>
    <circle cx="${cx + 2}" cy="${cy}" r="6.5" fill="${TINTA}"/>
    <circle cx="${cx + 8}" cy="${cy - 7}" r="5" fill="#FFFFFF"/>
    <circle cx="${cx - 3}" cy="${cy + 6}" r="2.5" fill="#FFFFFF"/>`;

  // Enojados: el párpado baja hacia la nariz (lado interior).
  const ojoEnojado = (color) => (cx, cy, lado) => {
    const s = lado === 'izq' ? 1 : -1; // +1: la nariz queda a la derecha del ojo
    const parpado = `M${cx - 34 * s} ${cy - 22} L${cx + 36 * s} ${cy + 4} L${cx + 36 * s} ${cy - 26} L${cx - 34 * s} ${cy - 30} Z`;
    return `<ellipse cx="${cx}" cy="${cy + 4}" rx="27" ry="19" fill="#FFFFFF" ${trazo(5)}/>
    <circle cx="${cx + 5 * s}" cy="${cy + 8}" r="10.5" fill="${color}"/>
    <circle cx="${cx + 5 * s}" cy="${cy + 8}" r="5" fill="${TINTA}"/>
    <path d="${parpado}" fill="${PIEL}" ${trazo(5)}/>`;
  };

  // Dolor: "> <".
  const ojoDolor = (cx, cy, lado) => {
    const s = lado === 'izq' ? 1 : -1;
    return `<path d="M${cx - 19 * s} ${cy - 19} L${cx + 17 * s} ${cy} L${cx - 19 * s} ${cy + 19}" fill="none" stroke="${TINTA}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  };

  // Felices y cerrados "^ ^" (sorbiendo fideos, disfrutándolos).
  const ojoCerrado = (cx, cy) => `<path d="M${cx - 24} ${cy + 6} Q${cx} ${cy - 20} ${cx + 24} ${cy + 6}" fill="none" ${trazo(7)}/>`;

  // ───────────── bocas (centro 280, 500) ─────────────
  const BOCAS = {
    cansada: `<path d="M250 500 q15 -12 30 0 t30 0" fill="none" ${trazo(5)}/>`,
    o: `<ellipse cx="280" cy="504" rx="17" ry="22" fill="${BOCA_OSCURA}" ${trazo(5)}/><ellipse cx="280" cy="516" rx="9" ry="6" fill="#E86A79"/>`,
    enojada: `<rect x="244" y="488" width="72" height="26" rx="9" fill="#FFFFFF" ${trazo(5)}/>
      <path d="M244 501 H316 M262 488 V514 M280 488 V514 M298 488 V514" fill="none" stroke="${TINTA}" stroke-width="2.5"/>`,
    dolor: `<path d="M248 504 L259 495 L270 506 L281 495 L292 506 L303 495 L314 504" fill="none" ${trazo(6)}/>`,
    fideos: `<ellipse cx="280" cy="502" rx="12" ry="10" fill="${BOCA_OSCURA}" ${trazo(5)}/>
      <path d="M273 504 C269 528 278 546 271 574 M280 506 C284 530 277 550 286 578 M287 504 C295 524 288 544 295 566" fill="none" stroke="#1C1410" stroke-width="10" stroke-linecap="round"/>
      <path d="M273 504 C269 528 278 546 271 574 M280 506 C284 530 277 550 286 578 M287 504 C295 524 288 544 295 566" fill="none" stroke="#F2D16B" stroke-width="5" stroke-linecap="round"/>`,
    sonrisa: `<path d="M240 488 Q280 532 320 488 Q280 504 240 488 Z" fill="${BOCA_OSCURA}" ${trazo(5)}/>
      <path d="M247 491 Q280 503 313 491 L311 497 Q280 509 249 497 Z" fill="#FFFFFF"/>`,
  };

  // ───────────── cejas ─────────────
  const CEJAS_DE = {
    cansada: ['M168 342 Q205 316 252 332', 'M310 330 Q352 312 392 340'],
    sorprendida: ['M170 318 Q208 288 250 306', 'M312 304 Q352 284 390 314'],
    enojada: ['M170 322 Q212 324 256 350', 'M306 346 Q350 320 392 318'],
    dolor: ['M172 344 Q214 336 250 316', 'M312 314 Q350 332 390 342'],
    fideos: ['M170 330 Q208 310 250 322', 'M312 320 Q352 306 390 328'],
    sonrisa: ['M170 326 Q208 300 250 314', 'M312 312 Q352 296 390 322'],
  };

  // Vena de enojo, como símbolo de caricatura: va en la capa de extras, encima del flequillo, en la frente.
  const VENA = `<g data-vena="1" fill="none" stroke="#E03131" stroke-width="6" stroke-linecap="round"><path d="M362 268 q9 12 0 24 M390 268 q-9 12 0 24 M364 266 q12 9 24 0 M364 294 q12 -9 24 0"/></g>`;

  const cara = (id, nombre, dibujarOjos, bocaId, extra = '') => ({
    id,
    ranura: 'cara',
    nombre,
    colores: null,
    dibujar: (color, estado) => ({
      cara: ojos(dibujarOjos(colorDeOjos(estado))) + cejas(...CEJAS_DE[id]) + boca(BOCAS[bocaId]),
      ...(extra ? { extras: extra } : {}),
    }),
  });

  const caras = [
    cara('cansada', 'Cansada', (c) => par(ojoCansado(c)), 'cansada'),
    cara('sorprendida', 'Sorprendida', (c) => par(ojoGrande(c)), 'o'),
    cara('enojada', 'Enojada', (c) => par(ojoEnojado(c)), 'enojada', VENA),
    cara('dolor', '¡Auch!', () => par(ojoDolor), 'dolor'),
    cara('fideos', 'Sorbiendo fideos', () => par(ojoCerrado), 'fideos'),
    cara('sonrisa', 'Sonrisa', (c) => par(ojoGrande(c)), 'sonrisa'),
  ];

  // "Automática": dibuja la cara que toca según la barra (todos los personajes la arman con su propio mapa).
  function elegirCaraAutomatica(mapa, glow) {
    if (glow >= UMBRAL_AUTOMATICA) return mapa.arriba;
    if (glow <= -UMBRAL_AUTOMATICA) return mapa.abajo;
    return mapa.centro;
  }

  function piezaAuto(caraAutomatica, porId) {
    return {
      id: 'auto',
      ranura: 'cara',
      nombre: 'Automática',
      colores: null,
      dibujar: (color, estado, ctx = { glow: 0 }) => {
        const elegida = porId.get(elegirCaraAutomatica(caraAutomatica, ctx.glow));
        if (!elegida) throw new Error('cara automática desconocida');
        return elegida.dibujar(null, estado, ctx);
      },
    };
  }

  const CARA_AUTOMATICA = { arriba: 'sonrisa', centro: 'cansada', abajo: 'dolor' };
  const piezas = [piezaAuto(CARA_AUTOMATICA, new Map(caras.map((p) => [p.id, p]))), ...caras];

  const api = { piezas, CARA_AUTOMATICA, UMBRAL_AUTOMATICA, piezaAuto, elegirCaraAutomatica };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).caras = api;
  }
})(globalThis);
