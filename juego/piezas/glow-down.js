// piezas/glow-down.js — piezas de glow-down de Camila ("desastre chistoso"; nunca cambian su cuerpo).
// Todas llevan rumbo 'baja'. La botarga es la pieza especial (se desbloquea con un anuncio).
(function (global) {
  'use strict';
  const req = (ruta, nombre) => (typeof require === 'function' ? require(ruta) : global.Juego.piezas[nombre]);
  const G = req('./geometria.js', 'geometria');
  const D = req('./desastre.js', 'desastre');
  const ropaV1 = req('./ropa.js', 'ropa');
  const { TINTA, PIEL, trazo, mezclar, PALETA_PELO } = G;

  const T = trazo(6);
  const baja = (p) => ({ ...p, rumbo: 'baja' });
  const espejo = (svg) => `<g transform="translate(560 0) scale(-1 1)">${svg}</g>`;
  const oscuro = (c, t = 0.18) => mezclar(c, '#000000', t);
  const azar = (n) => {
    const x = Math.sin(n * 91.345 + 11.7) * 24634.6345;
    return x - Math.floor(x);
  };

  // ───────────── pelo ─────────────
  // Electrocutada: todo el pelo en picos, con chispas.
  const electrocutada = baja({
    id: 'electrocutada',
    ranura: 'pelo',
    nombre: 'Electrocutada',
    colores: PALETA_PELO,
    dibujar: (color) => {
      const pts = [];
      const n = 30;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 0.78 + (i / (n - 1)) * Math.PI * 1.44; // de abajo-izquierda a abajo-derecha, por arriba
        const r = i % 2 ? 196 : 262 + azar(i) * 26;
        pts.push(`${(280 + Math.cos(a) * r).toFixed(1)},${(372 + Math.sin(a) * r).toFixed(1)}`);
      }
      const chispa = (x, y, g) => `<path d="M${x} ${y} l14 -18 l-4 14 l16 -6 l-14 20 l4 -14 Z" fill="#FFE066" ${trazo(3)} transform="rotate(${g} ${x} ${y})"/>`;
      const flequillo = `<path d="M128 352 C 118 262 190 206 280 206 C 370 206 442 262 432 352 L 410 300 L 400 350 L 372 286 L 356 340 L 324 280 L 304 336 L 276 276 L 254 336 L 228 282 L 206 342 L 178 290 L 162 348 L 142 300 Z" fill="${color}" ${T}/>`;
      return {
        'pelo-atras': `<polygon points="${pts.join(' ')} 400,560 160,560" fill="${color}" ${T}/>`,
        'pelo-frente': flequillo + chispa(96, 170, -20) + chispa(452, 150, 15) + chispa(300, 96, 5),
      };
    },
  });

  // De escoba: pelo esponjado y erizado como paja, con mechones de todos los tamaños.
  const escoba = baja({
    id: 'escoba',
    ranura: 'pelo',
    nombre: 'Pelo de escoba',
    colores: PALETA_PELO,
    dibujar: (color) => {
      const claro = mezclar(color, '#FFFFFF', 0.25);
      const pts = [];
      const n = 52;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 0.72 + (i / (n - 1)) * Math.PI * 1.56;
        const r = i % 2 ? 196 + azar(i + 7) * 14 : 222 + azar(i) * 52;
        pts.push(`${(280 + Math.cos(a) * r).toFixed(1)},${(368 + Math.sin(a) * r * 0.96).toFixed(1)}`);
      }
      const mata = `<polygon points="${pts.join(' ')} 420,600 140,600" fill="${color}" ${T}/>`;
      // Flequillo de paja: mechones disparejos que apuntan a lados distintos.
      const puntas = [];
      for (let k = 0; k <= 14; k++) {
        const x = 136 + k * 21;
        puntas.push(`L${(x + (azar(k + 20) - 0.5) * 14).toFixed(1)} ${(306 + azar(k + 50) * 54).toFixed(1)}`);
        if (k < 14) puntas.push(`L${(x + 10).toFixed(1)} ${(292 + azar(k + 90) * 14).toFixed(1)}`);
      }
      const flequillo = `<path d="M128 356 C 116 256 190 204 280 204 C 370 204 444 256 432 356 ${puntas.reverse().join(' ')} Z" fill="${color}" ${T}/>`;
      const paja = `<g fill="none" stroke="${claro}" stroke-width="5" stroke-linecap="round" opacity=".8"><path d="M190 240 l-26 -40 M240 222 l-8 -44 M318 222 l14 -42 M372 244 l30 -34 M166 300 l-40 -10 M396 296 l42 -14"/></g>`;
      const sueltos = `<g fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"><path d="M214 206 q-20 -60 10 -96"/><path d="M300 200 q30 -56 -4 -104"/><path d="M236 330 q-16 40 4 70"/><path d="M340 326 q22 34 2 66"/></g>`;
      return { 'pelo-atras': mata, 'pelo-frente': flequillo + paja + sueltos };
    },
  });

  // ───────────── ropa ─────────────
  const pijama = ropaV1.piezas.find((p) => p.id === 'pijama-nubes');
  const pijamaBarro = baja({
    id: 'pijama-barro',
    ranura: 'ropa',
    nombre: 'Pijama con barro',
    colores: pijama.colores,
    dibujar: (color, estado) => ({ ropa: pijama.dibujar(color, estado).ropa + D.barro({ x: 110, y: 620, w: 340, h: 540 }) }),
  });

  // Ropa remendada: suéter viejo con hoyos y parches, y pantalón guango con las rodillas rotas.
  const remendada = baja({
    id: 'remendada',
    ranura: 'ropa',
    nombre: 'Ropa remendada',
    colores: ['#8D7B68', '#6B8E23', '#A0522D', '#708090', '#B8860B'],
    dibujar: (color) => {
      const borde = oscuro(color);
      const pantalon = `<path d="M110 930 L450 930 L470 1180 L310 1180 L292 1010 Q 280 992 268 1010 L250 1180 L90 1180 Z" fill="#5C6B7A" ${T}/>` +
        `<path d="M96 1180 l14 -16 l14 16 l14 -16 l14 16 l14 -16 l14 16 l14 -16 l14 16 l14 -16 l14 16 M310 1180 l14 -16 l14 16 l14 -16 l14 16 l14 -16 l14 16 l14 -16 l14 16 l14 -16 l14 16" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>` +
        `<rect x="146" y="1060" width="64" height="54" rx="6" fill="#E9C46A" ${trazo(4)} transform="rotate(-6 178 1087)"/><path d="M152 1066 l52 0 M152 1108 l52 0" stroke="${TINTA}" stroke-width="2.5" stroke-dasharray="6 5" transform="rotate(-6 178 1087)"/>` +
        `<ellipse cx="370" cy="1086" rx="30" ry="20" fill="#3A2A20" ${trazo(4)}/>`;
      const manga = `<path d="M158 588 Q 112 584 88 628 Q 58 712 50 800 Q 46 846 50 884 L 132 884 Q 134 836 142 790 Q 156 716 166 650 Z" fill="${color}" ${T}/>`;
      const sueter = `<path d="M150 584 Q 280 620 410 584 Q 444 600 452 640 L 466 966 L 94 966 L 108 640 Q 116 600 150 584 Z" fill="${color}" ${T}/>` +
        `<path d="M108 940 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18 l12 18 l12 -18" fill="none" stroke="${borde}" stroke-width="4"/>`;
      const parche = (x, y, c, g) => `<g transform="rotate(${g} ${x + 35} ${y + 30})"><rect x="${x}" y="${y}" width="70" height="60" rx="6" fill="${c}" ${trazo(4)}/><rect x="${x + 6}" y="${y + 6}" width="58" height="48" rx="4" fill="none" stroke="${TINTA}" stroke-width="2.5" stroke-dasharray="6 5"/></g>`;
      const hoyos = `<ellipse cx="330" cy="700" rx="20" ry="14" fill="#3A2A20" ${trazo(4)}/><ellipse cx="92" cy="760" rx="11" ry="16" fill="#3A2A20" ${trazo(3)}/>`;
      return { ropa: pantalon + sueter + manga + espejo(manga) + parche(180, 760, '#E76F51', -8) + parche(300, 840, '#90BE6D', 6) + hoyos };
    },
  });

  // La botarga: un vaso de fideos gigante e inflable (especial: se desbloquea con un anuncio).
  const botarga = baja({
    id: 'botarga',
    ranura: 'ropa',
    nombre: 'Botarga de vaso de fideos',
    especial: true,
    colores: ['#E03131', '#FF922B', '#2FB57E', '#5BC8F5', '#7C5CFA'],
    dibujar: (color) => ({ ropa: D.botarga('fideos', { x: 70, y: 560, w: 420, h: 720 }, color) }),
  });

  // ───────────── zapatos: chancletas desparejas, una con la tira rota ─────────────
  const chancletas = baja({
    id: 'chancletas',
    ranura: 'zapatos',
    nombre: 'Chancletas desparejas',
    colores: ['#FFCE2E', '#5BC8F5', '#FF4B6E', '#2FB57E', '#7C5CFA'],
    dibujar: (color) => {
      const otra = color === '#2FB57E' ? '#FF922B' : '#2FB57E';
      const pie = (cx) => `<path d="M${cx - 34} 1186 L${cx + 34} 1186 L${cx + 40} 1240 Q ${cx} 1262 ${cx - 40} 1240 Z" fill="${PIEL}" ${trazo(5)}/>` +
        [-24, -10, 4, 18, 30].map((dx, i) => `<circle cx="${cx + dx}" cy="${1248 - (i === 0 ? 2 : 0)}" r="${i === 0 ? 9 : 7}" fill="${PIEL}" ${trazo(3.5)}/>`).join('');
      const suela = (cx, c) => `<ellipse cx="${cx}" cy="${1262}" rx="52" ry="14" fill="${c}" ${trazo(5)}/>`;
      const tira = (cx, c, rota) => (rota
        ? `<path d="M${cx - 30} 1236 Q ${cx - 16} 1212 ${cx - 4} 1226 M${cx + 30} 1236 Q ${cx + 24} 1214 ${cx + 12} 1218" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`
        : `<path d="M${cx - 30} 1236 Q ${cx} 1200 ${cx + 30} 1236" fill="none" stroke="${TINTA}" stroke-width="14" stroke-linecap="round"/><path d="M${cx - 30} 1236 Q ${cx} 1200 ${cx + 30} 1236" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`);
      return { zapatos: suela(200, color) + pie(200) + tira(200, color, false) + suela(360, otra) + pie(360) + tira(360, otra, true) };
    },
  });

  // ───────────── uñas mordidas, con tierra ─────────────
  const mordidas = baja({
    id: 'mordidas',
    ranura: 'unas',
    nombre: 'Mordidas con tierra',
    colores: ['#7A4E2D', '#5B3A1E', '#556B2F', '#3A2A20'],
    dibujar: (color) => ({ unas: G.dibujarUnas(color, 'cortas') }),
  });

  // ───────────── lentes rotos, con más cinta ─────────────
  const rotos = baja({
    id: 'rotos',
    ranura: 'lentes',
    nombre: 'Rotos con más cinta',
    colores: G.PALETA_MARCOS,
    dibujar: (color) => {
      const lente = (cx, cy, r) => `<circle data-lente="1" cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,0.18)" stroke="${color}" stroke-width="9"/>`;
      const grieta = (cx, cy) => `<path d="M${cx - 30} ${cy - 30} L${cx - 6} ${cy - 4} L${cx - 20} ${cy + 8} L${cx + 8} ${cy + 34} M${cx - 6} ${cy - 4} L${cx + 26} ${cy - 18}" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      const cinta = (x, y, g) => `<g transform="rotate(${g} ${x + 18} ${y + 13})"><rect x="${x}" y="${y}" width="36" height="26" rx="3" fill="#F8F9FA" ${trazo(3)}/><path d="M${x + 7} ${y + 8}h22 M${x + 7} ${y + 16}h22" stroke="#CED4DA" stroke-width="2"/></g>`;
      return {
        lentes: `<g>${lente(218, 405, 52)}${grieta(218, 405)}<g transform="rotate(-12 344 392)">${lente(344, 392, 50)}${grieta(350, 392)}</g>
          <path d="M268 398 Q282 384 294 392" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
          <path d="M167 399 L124 391 M394 386 L438 372" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
          ${cinta(262, 380, -10)}${cinta(150, 378, 70)}${cinta(332, 338, 20)}</g>`,
      };
    },
  });

  // ───────────── extras de desastre ─────────────
  const extra = (id, nombre, dibujar) => baja({ id, ranura: 'extras', nombre, colores: null, dibujar: (c, e) => ({ extras: dibujar(e) }) });
  const barro = extra('barro', 'Con barro', () => D.barro({ x: 150, y: 330, w: 260, h: 210 }) + D.barro({ x: 120, y: 660, w: 320, h: 520 }));
  const manchas = extra('manchas', 'Manchas de salsa', () => D.manchas({ x: 130, y: 640, w: 300, h: 300 }));
  const chicle = extra('chicle', 'Chicle en el pelo', () => D.chicle({ x: 112, y: 236, w: 90, h: 90 }));
  const nido = extra('nido', 'Nido en la cabeza', () => D.nido(G.cabeza));

  const api = { piezas: [electrocutada, escoba, pijamaBarro, remendada, botarga, chancletas, mordidas, rotos, barro, manchas, chicle, nido] };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).glowDown = api;
  }
})(globalThis);
