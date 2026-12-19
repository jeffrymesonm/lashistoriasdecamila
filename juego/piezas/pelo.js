// piezas/pelo.js — peinados nuevos de Camila. El original (moño con lápiz) vive en piezas/antes.js.
// Cada peinado dibuja en dos capas: 'pelo-atras' (detrás de la cabeza) y 'pelo-frente' (flequillo, mechones, adornos).
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;
  const { TINTA, trazo, mezclar, PALETA_PELO } = G;

  const CORAL = '#FF4B6E';
  const espejo = (svg) => `<g transform="translate(560 0) scale(-1 1)">${svg}</g>`;
  const contorno = `fill="${TINTA}" stroke="${TINTA}" stroke-width="12" stroke-linejoin="round"`;

  // Une varias formas en una sola silueta: primero todas con contorno grueso, luego todas con relleno.
  const unir = (formas, color) => formas.map((f) => f(contorno)).join('') + formas.map((f) => f(`fill="${color}"`)).join('');

  // Mechón en forma de hoja (punta arriba y abajo) que baja de (x0,y0) a (x1,y1), con ancho máximo w; ondulado si amp > 0.
  function mechon(x0, y0, x1, y1, w, amp = 0, ciclos = 0) {
    const n = 32;
    const izq = [];
    const der = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t + (amp ? Math.sin(t * ciclos * Math.PI * 2) * amp : 0);
      const y = y0 + (y1 - y0) * t;
      const medio = (w / 2) * Math.sin(Math.PI * Math.pow(t, 0.75));
      izq.push(`${(x - medio).toFixed(1)} ${y.toFixed(1)}`);
      der.push(`${(x + medio).toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M${izq.join(' L')} L${der.reverse().join(' L')} Z`;
  }

  // Casquete con flequillo en cortinas (raya al medio) y brillos.
  function casquete(color) {
    const claro = mezclar(color, '#FFFFFF', 0.25);
    return `<path d="M128 358 C 116 258 190 202 280 202 C 370 202 444 258 432 358 C 410 330 350 318 280 296 C 210 318 150 330 128 358 Z" fill="${color}" ${trazo(6)}/>` +
      `<g fill="none" stroke="${claro}" stroke-width="7" stroke-linecap="round" opacity=".75"><path d="M186 262 Q 240 226 306 236"/><path d="M340 232 Q 388 240 410 280"/></g>`;
  }

  // Melena larga detrás de la cabeza y los hombros.
  const melenaLarga = (color, largo) =>
    `<path d="M130 330 C 60 430 56 650 96 ${largo - 30} Q 150 ${largo} 190 ${largo - 50} L 190 560 L 370 560 L 370 ${largo - 50} Q 410 ${largo} 464 ${largo - 30} C 504 650 500 430 430 330 Z" fill="${color}" ${trazo(6)}/>`;

  // Mechones que caen por delante de los hombros, desde debajo de la mandíbula (las orejas quedan a la vista).
  function mechones(color, amp = 0, ciclos = 0) {
    const claro = mezclar(color, '#FFFFFF', 0.25);
    const uno = `<path d="${mechon(142, 462, 128, 716, 62, amp, ciclos)}" fill="${color}" ${trazo(6)}/><path d="M140 510 Q 124 600 128 690" fill="none" stroke="${claro}" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
    return uno + espejo(uno);
  }

  const pieza = (id, nombre, dibujar, extra = {}) => ({ id, ranura: 'pelo', nombre, colores: PALETA_PELO, dibujar, ...extra });

  // ───────────── pelo suelto y brillante ─────────────
  const sueltoBrillante = pieza('suelto-brillante', 'Suelto y brillante', (color) => ({
    'pelo-atras': melenaLarga(color, 790),
    'pelo-frente': casquete(color) + mechones(color),
  }));

  // ───────────── ondas (especial) ─────────────
  const ondas = pieza('ondas', 'Ondas', (color) => {
    const formas = [
      (e) => `<path d="${mechon(128, 380, 96, 810, 120, 16, 3)}" ${e}/>`,
      (e) => `<path d="${mechon(432, 380, 464, 810, 120, -16, 3)}" ${e}/>`,
      (e) => `<path d="M170 400 L390 400 L390 760 L170 760 Z" ${e}/>`,
    ];
    return {
      'pelo-atras': unir(formas, color),
      'pelo-frente': casquete(color) + mechones(color, 12, 2.5),
    };
  }, { especial: true });

  // ───────────── trenza sobre el hombro ─────────────
  const trenza = pieza('trenza', 'Trenza', (color) => {
    const claro = mezclar(color, '#FFFFFF', 0.25);
    const n = 9;
    const centros = Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      return { x: 404 + 24 * t + 10 * Math.sin(t * Math.PI * 2), y: 452 + 353 * t, rx: 26 - 7 * t, giro: i % 2 === 0 ? 26 : -26 };
    });
    const formas = centros.map((c) => (e) => `<ellipse cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" rx="${c.rx.toFixed(1)}" ry="23" transform="rotate(${c.giro} ${c.x.toFixed(1)} ${c.y.toFixed(1)})" ${e}/>`);
    const brillos = centros.map((c) => `<path d="M${(c.x - 9).toFixed(1)} ${(c.y - 4).toFixed(1)} Q ${c.x.toFixed(1)} ${(c.y - 12).toFixed(1)} ${(c.x + 9).toFixed(1)} ${(c.y - 4).toFixed(1)}" fill="none" stroke="${claro}" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>`).join('');
    const fin = centros[n - 1];
    const punta = `<ellipse cx="${fin.x.toFixed(1)}" cy="${(fin.y + 36).toFixed(1)}" rx="14" ry="20" fill="${color}" ${trazo(5)}/>` +
      `<rect x="${(fin.x - 18).toFixed(1)}" y="${(fin.y + 14).toFixed(1)}" width="36" height="13" rx="5" fill="${CORAL}" ${trazo(4)}/>`;
    return {
      'pelo-atras': `<path d="M136 360 C 118 450 150 540 200 572 L 360 572 C 410 540 442 450 424 360 Z" fill="${color}" ${trazo(6)}/>`,
      'pelo-frente': casquete(color) + punta + unir(formas, color) + brillos,
    };
  });

  // ───────────── coleta alta ─────────────
  const coletaAlta = pieza('coleta-alta', 'Coleta alta', (color) => {
    const claro = mezclar(color, '#FFFFFF', 0.25);
    return {
      'pelo-atras': `<path d="M262 222 C 292 118 410 96 462 176 C 516 262 502 400 452 520 C 438 462 452 376 414 300 C 384 250 330 232 300 234 Z" fill="${color}" ${trazo(6)}/>` +
        `<path d="M330 150 Q 440 160 470 270 Q 482 340 462 420" fill="none" stroke="${claro}" stroke-width="7" stroke-linecap="round" opacity=".7"/>`,
      'pelo-frente': casquete(color) + `<ellipse cx="292" cy="212" rx="28" ry="13" transform="rotate(-8 292 212)" fill="${CORAL}" ${trazo(5)}/>`,
    };
  });

  // ───────────── moño con lazo (mitad suelto) ─────────────
  // Con el gorro puesto, el moño y su lazo quedan debajo (no se asoman por arriba).
  const monoLazo = pieza('mono-lazo', 'Moño con lazo', (color, estado) => {
    const gorro = Boolean(estado && estado.extras && Object.hasOwn(estado.extras, 'gorro'));
    const mono = unir([
      (e) => `<circle cx="280" cy="148" r="64" ${e}/>`,
      (e) => `<circle cx="332" cy="174" r="46" ${e}/>`,
    ], color);
    const lazo = `<g data-lazo="1"><ellipse cx="238" cy="206" rx="38" ry="22" transform="rotate(-18 238 206)" fill="${CORAL}" ${trazo(5)}/>` +
      `<ellipse cx="322" cy="206" rx="38" ry="22" transform="rotate(18 322 206)" fill="${CORAL}" ${trazo(5)}/>` +
      `<path d="M270 218 L252 252 L276 244 Z M290 218 L308 252 L284 244 Z" fill="${CORAL}" ${trazo(4)}/>` +
      `<circle cx="280" cy="210" r="14" fill="${CORAL}" ${trazo(5)}/></g>`;
    return {
      'pelo-atras': melenaLarga(color, 790) + (gorro ? '' : `<g data-mono="1">${mono}</g>`),
      'pelo-frente': casquete(color) + mechones(color) + (gorro ? '' : lazo),
    };
  });

  const api = { piezas: [sueltoBrillante, ondas, trenza, coletaAlta, monoLazo] };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).pelo = api;
  }
})(globalThis);
