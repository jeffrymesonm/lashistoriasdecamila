// piezas/vestuario.js — vestuario que se adapta al cuerpo de cada personaje copiado de la serie (Valeria, Mateo,
// Daniela, Sebastián, la jefa y el señor de los fideos). Cada personaje describe su cuerpo en una "geo" (cara, hombros,
// brazos, cintura, piernas y pies, en su propio espacio) y `crearPiezas(geo, receta)` le arma su juego de piezas:
// peinados, ropa, zapatos y extras de glow-up y de glow-down, la botarga y su pieza de lujo.
(function (global) {
  'use strict';
  const req = (ruta, nombre) => (typeof require === 'function' ? require(ruta) : global.Juego.piezas[nombre]);
  const D = req('./desastre.js', 'desastre');
  const G = req('./geometria.js', 'geometria');
  const { mezclar } = G;

  const TINTA = '#1c1410';
  const r1 = (n) => Math.round(n * 10) / 10;
  const T = (w = 6) => `stroke="${TINTA}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const oscuro = (c, t = 0.18) => mezclar(c, '#000000', t);
  const claro = (c, t = 0.35) => mezclar(c, '#FFFFFF', t);
  const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;
  const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // ───────────── paletas (todos los colores tienen nombre en colores.js) ─────────────
  const VIVOS = ['#FF4B6E', '#5BC8F5', '#FFCE2E', '#7C5CFA', '#2FB57E', '#1C1410'];
  const ELEGANTE = ['#1C1410', '#3C78D8', '#8E2B4A', '#4A4A5A', '#FFFFFF'];
  const PASTEL = ['#F4A6C0', '#B8A6F0', '#9AD6F2', '#A8E0C5', '#F5D26B'];
  const DESASTRE = ['#8D7B68', '#6B8E23', '#A0522D', '#708090', '#B8860B'];
  const ZAPATOS = ['#FFFFFF', '#1C1410', '#FF4B6E', '#5BC8F5', '#FFCE2E'];
  const BOTARGA = ['#E03131', '#FF922B', '#2FB57E', '#5BC8F5', '#7C5CFA'];
  // la primera opción de cada botarga es su color de la serie: vaso rojo, Fideo azul, tenis turquesa RAYO
  const BOTARGA_POR_TIPO = {
    fideos: BOTARGA,
    fideo: ['#5BC8F5', '#7C5CFA', '#FFCE2E', '#2FB57E', '#FF4B6E'],
    tenis: ['#2FB57E', '#E03131', '#5BC8F5', '#FFCE2E', '#7C5CFA'],
  };

  // ───────────── partes del cuerpo a partir de la geo ─────────────
  // Manga: un trazo grueso que sigue al brazo (como los brazos de la serie). hasta: 0..1 a lo largo del brazo.
  function manga(geo, lado, color, hasta) {
    const [h, c, m] = geo.brazos[lado];
    const pts = hasta <= 0.5 ? [h, entre(h, c, hasta * 2)] : [h, c, entre(c, m, (hasta - 0.5) * 2)];
    const d = `M${pts.map(pt).join(' L')}`;
    const a = geo.brazos.ancho;
    return `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${a + 14}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${a + 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const mangas = (geo, color, hasta) => (hasta > 0 ? manga(geo, 'izq', color, hasta) + manga(geo, 'der', color, hasta) : '');

  // Torso de una prenda de arriba, del cuello a `bajo` (y), con el ancho de los hombros.
  function torso(geo, color, bajo, { escote = 0.35, holgura = 1 } = {}) {
    const { cx } = geo.cara;
    const cw = geo.cara.rx * escote;
    const y0 = geo.cuelloY;
    const hi = geo.hombros.izq - 6;
    const hd = geo.hombros.der + 6;
    const hy = geo.hombros.y;
    const ci = cx - (geo.cadera.ancho / 2) * holgura;
    const cd = cx + (geo.cadera.ancho / 2) * holgura;
    return `<path d="M${r1(cx - cw)} ${r1(y0)} Q${r1(cx)} ${r1(y0 + cw * 0.9)} ${r1(cx + cw)} ${r1(y0)} L${r1(hd - 14)} ${r1(hy - 6)} Q${r1(hd + 12)} ${r1(hy)} ${r1(hd + 8)} ${r1(hy + 50)} L${r1(cd)} ${r1(bajo)} L${r1(ci)} ${r1(bajo)} L${r1(hi - 8)} ${r1(hy + 50)} Q${r1(hi - 12)} ${r1(hy)} ${r1(hi + 14)} ${r1(hy - 6)} Z" fill="${color}" ${T()}/>`;
  }

  // Pantalón: dos piernas de la cintura a los tobillos (largo 0..1 de la pierna).
  function pantalon(geo, color, largo = 1) {
    const { cx } = geo.cara;
    const y0 = geo.cintura.y;
    const yt = geo.piernas.y1;
    const yf = y0 + (yt - y0) * largo;
    const a = geo.piernas.ancho / 2 + 6;
    const ci = cx - geo.cadera.ancho / 2;
    const cd = cx + geo.cadera.ancho / 2;
    const ent = y0 + (yt - y0) * 0.32;
    const pierna = (px, lado) => {
      const fuera = lado < 0 ? ci : cd;
      return `<path d="M${r1(fuera)} ${r1(y0)} L${r1(cx)} ${r1(y0)} L${r1(cx + lado * 4)} ${r1(ent)} L${r1(px - lado * a)} ${r1(yf)} L${r1(px + lado * a)} ${r1(yf)} Z" fill="${color}" ${T()}/>`;
    };
    return pierna(geo.piernas.izq, -1) + pierna(geo.piernas.der, 1) +
      `<path d="M${r1(ci)} ${r1(y0)} L${r1(cd)} ${r1(y0)}" stroke="${oscuro(color)}" stroke-width="10"/>`;
  }

  // Falda acampanada de la cintura a `bajo`.
  function falda(geo, color, bajo, vuelo = 1.25) {
    const { cx } = geo.cara;
    const y0 = geo.cintura.y;
    const ai = (geo.cintura.ancho / 2) * 1.02;
    const ab = (geo.cadera.ancho / 2) * vuelo + (bajo - y0) * 0.12;
    return `<path d="M${r1(cx - ai)} ${r1(y0)} L${r1(cx + ai)} ${r1(y0)} L${r1(cx + ab)} ${r1(bajo)} Q${r1(cx)} ${r1(bajo + 22)} ${r1(cx - ab)} ${r1(bajo)} Z" fill="${color}" ${T()}/>` +
      `<path d="M${r1(cx - ab * 0.45)} ${r1(y0 + 30)} L${r1(cx - ab * 0.62)} ${r1(bajo - 10)} M${r1(cx + ab * 0.45)} ${r1(y0 + 30)} L${r1(cx + ab * 0.62)} ${r1(bajo - 10)}" stroke="${oscuro(color)}" stroke-width="4" fill="none"/>`;
  }

  function velo_(geo) {
    const { cx, cy, rx, ry } = geo.cara;
    return `<path d="M${r1(cx - rx * 0.9)} ${r1(cy - ry * 0.7)} Q${r1(cx)} ${r1(cy - ry * 1.5)} ${r1(cx + rx * 0.9)} ${r1(cy - ry * 0.7)} L${r1(cx + rx * 1.6)} ${r1(geo.cintura.y + 40)} Q${r1(cx)} ${r1(geo.cintura.y + 80)} ${r1(cx - rx * 1.6)} ${r1(geo.cintura.y + 40)} Z" fill="#FFFFFF" fill-opacity=".78" ${T(4)}/>`;
  }

  const brillitos = (geo, color) => {
    const { cx } = geo.cara;
    const pts = [[-0.25, 0.3], [0.2, 0.2], [0.05, 0.55], [-0.18, 0.75], [0.28, 0.68]];
    const y0 = geo.cuelloY;
    const h = geo.cintura.y - y0;
    return pts.map(([fx, fy]) => `<polygon points="${G.estrella(cx + fx * geo.cadera.ancho, y0 + fy * h, 9, 3.6)}" fill="${color}"/>`).join('');
  };

  // Piernas de piel de la cintura a los tobillos (van en el cuerpo fijo: se ven con faldas y vestidos cortos).
  function piernasDePiel(geo) {
    const a = geo.piernas.ancho / 2;
    const pierna = (x) => `<rect x="${r1(x - a)}" y="${r1(geo.cintura.y)}" width="${r1(a * 2)}" height="${r1(geo.piernas.y1 - geo.cintura.y)}" rx="${r1(a)}" fill="${geo.piel}" ${T()}/>`;
    return pierna(geo.piernas.izq) + pierna(geo.piernas.der);
  }

  // ───────────── ropa: conjuntos ─────────────
  const ROPA = {
    // Vestido corto de fiesta con brillitos.
    'vestido-fiesta': (geo, c) => ({
      ropa: falda(geo, c, geo.cintura.y + (geo.piernas.y1 - geo.cintura.y) * 0.42) + torso(geo, c, geo.cintura.y + 8, { escote: 0.45 }) +
        `<path d="M${r1(geo.cara.cx - geo.cintura.ancho / 2)} ${r1(geo.cintura.y)} L${r1(geo.cara.cx + geo.cintura.ancho / 2)} ${r1(geo.cintura.y)}" stroke="${claro(c, 0.6)}" stroke-width="12"/>` + brillitos(geo, claro(c, 0.7)),
    }),
    // Vestido largo (hasta arriba del tobillo); con `velo`, un velo de novia detrás de la cabeza.
    'vestido-largo': (geo, c, { velo = false } = {}) => ({
      ...(velo ? { 'pelo-atras': velo_(geo) } : {}),
      ropa: falda(geo, c, geo.piernas.y1 - 30, 1.35) + torso(geo, c, geo.cintura.y + 8, { escote: 0.4 }) +
        `<path d="M${r1(geo.cara.cx - geo.cintura.ancho / 2)} ${r1(geo.cintura.y)} L${r1(geo.cara.cx + geo.cintura.ancho / 2)} ${r1(geo.cintura.y)}" stroke="${claro(c, 0.5)}" stroke-width="14"/>`,
      mangas: mangas(geo, c, 0.12),
    }),
    // Blusa con jeans.
    casual: (geo, c) => ({
      ropa: pantalon(geo, '#4F7BC0') + torso(geo, c, geo.cintura.y + 30) +
        `<path d="M${r1(geo.cara.cx - 20)} ${r1(geo.cuelloY + 40)} q20 18 40 0" fill="none" stroke="${oscuro(c)}" stroke-width="5"/>`,
      mangas: mangas(geo, c, 0.25),
    }),
    // Sudadera con capucha y pants deportivos.
    deportivo: (geo, c) => {
      const { cx } = geo.cara;
      const bolsa = `<path d="M${r1(cx - 60)} ${r1(geo.cintura.y - 40)} L${r1(cx + 60)} ${r1(geo.cintura.y - 40)} L${r1(cx + 80)} ${r1(geo.cintura.y + 10)} L${r1(cx - 80)} ${r1(geo.cintura.y + 10)} Z" fill="${oscuro(c, 0.1)}" ${T(4)}/>`;
      const capucha = `<path d="M${r1(cx - geo.cara.rx * 0.55)} ${r1(geo.cuelloY + 4)} Q${r1(cx)} ${r1(geo.cuelloY + 46)} ${r1(cx + geo.cara.rx * 0.55)} ${r1(geo.cuelloY + 4)}" fill="none" stroke="${oscuro(c)}" stroke-width="12" stroke-linecap="round"/>`;
      return {
        ropa: pantalon(geo, '#4A4A5A') + `<path d="M${r1(geo.piernas.izq - 30)} ${r1(geo.piernas.y1 - 6)} H${r1(geo.piernas.izq + 30)} M${r1(geo.piernas.der - 30)} ${r1(geo.piernas.y1 - 6)} H${r1(geo.piernas.der + 30)}" stroke="#FFFFFF" stroke-width="6"/>` +
          torso(geo, c, geo.cintura.y + 24) + bolsa + capucha,
        mangas: mangas(geo, c, 0.92),
      };
    },
    // Camisa con botones y pantalón de vestir.
    'camisa-elegante': (geo, c) => {
      const { cx } = geo.cara;
      const botones = [0.2, 0.4, 0.6, 0.8].map((t) => `<circle cx="${r1(cx)}" cy="${r1(geo.cuelloY + (geo.cintura.y - geo.cuelloY) * t)}" r="5" fill="#FFFFFF" ${T(2.5)}/>`).join('');
      const cuello = `<path d="M${r1(cx - 34)} ${r1(geo.cuelloY)} L${r1(cx)} ${r1(geo.cuelloY + 34)} L${r1(cx + 34)} ${r1(geo.cuelloY)}" fill="${claro(c, 0.6)}" ${T(4)}/>`;
      return {
        ropa: pantalon(geo, '#4A4A5A') + torso(geo, c, geo.cintura.y + 26) + `<path d="M${r1(cx)} ${r1(geo.cuelloY + 30)} V${r1(geo.cintura.y + 26)}" stroke="${oscuro(c)}" stroke-width="4"/>` + botones + cuello,
        mangas: mangas(geo, c, 0.9),
      };
    },
    // Saco abierto con camiseta y pantalón (traje): `corbata` 'corbata' | 'mono' | null.
    traje: (geo, c, { camisa = '#FFFFFF', corbata = 'corbata', colorCorbata = '#E03131' } = {}) => {
      const { cx } = geo.cara;
      const y0 = geo.cuelloY;
      const ya = geo.cintura.y + 50;
      const solapas = `<path d="M${r1(cx - 40)} ${r1(y0)} L${r1(cx)} ${r1(y0 + 120)} L${r1(cx - 22)} ${r1(ya)} L${r1(cx - geo.cadera.ancho / 2)} ${r1(ya)} Z" fill="${oscuro(c, 0.12)}" ${T(4)}/>` +
        `<path d="M${r1(cx + 40)} ${r1(y0)} L${r1(cx)} ${r1(y0 + 120)} L${r1(cx + 22)} ${r1(ya)} L${r1(cx + geo.cadera.ancho / 2)} ${r1(ya)} Z" fill="${oscuro(c, 0.12)}" ${T(4)}/>`;
      const pechera = `<path d="M${r1(cx - 40)} ${r1(y0)} L${r1(cx + 40)} ${r1(y0)} L${r1(cx)} ${r1(y0 + 120)} Z" fill="${camisa}" ${T(4)}/>`;
      const nudo = corbata === 'corbata'
        ? `<path data-corbata="1" d="M${r1(cx - 9)} ${r1(y0 + 8)} L${r1(cx + 9)} ${r1(y0 + 8)} L${r1(cx + 12)} ${r1(y0 + 96)} L${r1(cx)} ${r1(y0 + 112)} L${r1(cx - 12)} ${r1(y0 + 96)} Z" fill="${colorCorbata}" ${T(3)}/>`
        : corbata === 'mono'
          ? `<path data-corbata="1" d="M${r1(cx)} ${r1(y0 + 16)} l-26 -14 l0 28 Z M${r1(cx)} ${r1(y0 + 16)} l26 -14 l0 28 Z" fill="${colorCorbata}" ${T(3)}/><circle cx="${r1(cx)}" cy="${r1(y0 + 16)}" r="7" fill="${colorCorbata}" ${T(3)}/>`
          : '';
      const boton = `<circle cx="${r1(cx - 10)}" cy="${r1(geo.cintura.y)}" r="6" fill="${claro(c, 0.4)}" ${T(2.5)}/>`;
      return { ropa: pantalon(geo, c) + torso(geo, c, ya) + pechera + solapas + nudo + boton, mangas: mangas(geo, c, 0.92) };
    },
    // Guayabera blanca con alforzas y pantalón.
    guayabera: (geo, c) => {
      const { cx } = geo.cara;
      const alforzas = [-0.28, -0.18, 0.18, 0.28].map((f) => `<path d="M${r1(cx + f * geo.cadera.ancho)} ${r1(geo.cuelloY + 40)} V${r1(geo.cintura.y + 20)}" stroke="${oscuro(c, 0.15)}" stroke-width="4"/>`).join('');
      const bolsas = [-0.22, 0.22].map((f) => `<rect x="${r1(cx + f * geo.cadera.ancho - 26)}" y="${r1(geo.cintura.y - 30)}" width="52" height="40" rx="6" fill="${claro(c, 0.3)}" ${T(3)}/>`).join('');
      return { ropa: pantalon(geo, '#F0DDBB') + torso(geo, c, geo.cintura.y + 40) + alforzas + bolsas, mangas: mangas(geo, c, 0.3) };
    },
    // Chaqueta de chef cruzada, blanca, con pantalón de cuadritos.
    'chaqueta-chef': (geo, c) => {
      const { cx } = geo.cara;
      const botones = [0.25, 0.45, 0.65].flatMap((t) => [-26, 26].map((dx) => `<circle cx="${r1(cx + dx)}" cy="${r1(geo.cuelloY + (geo.cintura.y - geo.cuelloY) * t)}" r="6" fill="${TINTA}"/>`)).join('');
      const cuadros = `<path d="M${r1(geo.piernas.izq - 30)} ${r1(geo.cintura.y + 80)} H${r1(geo.piernas.der + 30)} M${r1(geo.piernas.izq - 30)} ${r1(geo.cintura.y + 160)} H${r1(geo.piernas.der + 30)} M${r1(geo.piernas.izq - 30)} ${r1(geo.cintura.y + 240)} H${r1(geo.piernas.der + 30)}" stroke="#FFFFFF" stroke-width="5" opacity=".7"/>`;
      return {
        ropa: pantalon(geo, '#4A4A5A') + cuadros + torso(geo, c, geo.cintura.y + 60) + botones +
          `<path d="M${r1(cx - 40)} ${r1(geo.cuelloY)} L${r1(cx + 40)} ${r1(geo.cuelloY)}" stroke="${oscuro(c, 0.1)}" stroke-width="14"/>`,
        mangas: mangas(geo, c, 0.92),
      };
    },
    // Chándal (chamarra de pants con cierre) y pants.
    chandal: (geo, c, { medalla = false } = {}) => {
      const { cx } = geo.cara;
      const xM = cx - geo.cadera.ancho * 0.33;
      const yM = geo.cuelloY + 70;
      const medallaSvg = medalla
        ? `<g data-medalla="1"><path d="M${r1(xM - 14)} ${r1(yM)} h28 l-6 34 h-16 Z" fill="#E03131" ${T(4)}/><circle cx="${r1(xM)}" cy="${r1(yM + 58)}" r="26" fill="#F2B705" ${T(5)}/><polygon points="${G.estrella(xM, yM + 58, 14, 5.5)}" fill="#FFF3D6"/></g>`
        : '';
      const raya = (x) => `<path d="M${r1(x)} ${r1(geo.cintura.y)} V${r1(geo.piernas.y1 - 10)}" stroke="#FFFFFF" stroke-width="7"/>`;
      return {
        ropa: pantalon(geo, c) + raya(geo.piernas.izq - geo.piernas.ancho / 2) + raya(geo.piernas.der + geo.piernas.ancho / 2) +
          torso(geo, c, geo.cintura.y + 26) + `<path d="M${r1(cx)} ${r1(geo.cuelloY + 20)} V${r1(geo.cintura.y + 26)}" stroke="${oscuro(c)}" stroke-width="5"/>` +
          `<circle cx="${r1(cx)}" cy="${r1(geo.cuelloY + 30)}" r="6" fill="#C0C0C8" ${T(2)}/>` + medallaSvg,
        mangas: mangas(geo, c, 0.92),
      };
    },
    // ───── glow-down ─────
    'pijama-barro': (geo, c) => {
      const caja = { x: geo.cara.cx - geo.cadera.ancho / 2, y: geo.cuelloY + 40, w: geo.cadera.ancho, h: geo.piernas.y1 - geo.cuelloY - 60 };
      return { ropa: pantalon(geo, c) + torso(geo, c, geo.cintura.y + 30) + D.barro(caja), mangas: mangas(geo, c, 0.92) };
    },
    remendada: (geo, c) => {
      const { cx } = geo.cara;
      const parche = (x, y, color, g) => `<g transform="rotate(${g} ${r1(x + 30)} ${r1(y + 25)})"><rect x="${r1(x)}" y="${r1(y)}" width="60" height="50" rx="6" fill="${color}" ${T(4)}/><rect x="${r1(x + 6)}" y="${r1(y + 6)}" width="48" height="38" rx="4" fill="none" stroke="${TINTA}" stroke-width="2.5" stroke-dasharray="6 5"/></g>`;
      const hoyo = (x, y) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="18" ry="12" fill="#3A2A20" ${T(3)}/>`;
      return {
        ropa: pantalon(geo, '#708090') + parche(geo.piernas.izq - 30, geo.piernas.y1 - 180, '#E9C46A', -8) + hoyo(geo.piernas.der, geo.piernas.y1 - 150) +
          torso(geo, c, geo.cintura.y + 40, { holgura: 1.12 }) + parche(cx - 70, geo.cuelloY + 90, '#E76F51', -6) + parche(cx + 20, geo.cintura.y - 60, '#90BE6D', 7) + hoyo(cx + 40, geo.cuelloY + 70),
        mangas: mangas(geo, c, 0.92),
      };
    },
  };

  // ───────────── zapatos ─────────────
  const ZAP = {
    // Botines vistos de frente: la caña y el pie, con suela.
    botines: (geo, c) => [geo.pies.izq, geo.pies.der].map(([x, y]) => {
      const { rx, ry } = geo.pies;
      return `<ellipse cx="${r1(x)}" cy="${r1(y + ry * 0.2)}" rx="${r1(rx * 0.95)}" ry="${r1(ry * 0.8)}" fill="${c}" ${T(5)}/>` +
        `<rect x="${r1(x - rx * 0.6)}" y="${r1(y - ry * 2.8)}" width="${r1(rx * 1.2)}" height="${r1(ry * 3)}" rx="12" fill="${c}" ${T(5)}/>` +
        `<path d="M${r1(x - rx * 0.9)} ${r1(y + ry * 0.85)} H${r1(x + rx * 0.9)}" stroke="${oscuro(c, 0.35)}" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M${r1(x - rx * 0.6)} ${r1(y - ry * 2.2)} H${r1(x + rx * 0.6)}" stroke="${oscuro(c, 0.15)}" stroke-width="5"/>`;
    }).join(''),
    chancletas: (geo, c) => {
      const otra = c === '#2FB57E' ? '#FF922B' : '#2FB57E';
      return [geo.pies.izq, geo.pies.der].map(([x, y], i) => {
        const col = i === 0 ? c : otra;
        const dedos = [-0.55, -0.25, 0.05, 0.32, 0.55].map((f, k) => `<circle cx="${r1(x + f * geo.pies.rx)}" cy="${r1(y - geo.pies.ry * 0.1)}" r="${k === 0 ? 8 : 6}" fill="${geo.piel}" ${T(3)}/>`).join('');
        const tira = i === 0
          ? `<path d="M${r1(x - geo.pies.rx * 0.6)} ${r1(y - 4)} Q${r1(x)} ${r1(y - geo.pies.ry * 1.6)} ${r1(x + geo.pies.rx * 0.6)} ${r1(y - 4)}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`
          : `<path d="M${r1(x - geo.pies.rx * 0.6)} ${r1(y - 4)} Q${r1(x - geo.pies.rx * 0.3)} ${r1(y - geo.pies.ry * 1.3)} ${r1(x - 4)} ${r1(y - geo.pies.ry)}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`;
        return `<ellipse cx="${r1(x)}" cy="${r1(y + geo.pies.ry * 0.45)}" rx="${r1(geo.pies.rx * 1.05)}" ry="${r1(geo.pies.ry * 0.55)}" fill="${col}" ${T(5)}/>` +
          `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(geo.pies.rx * 0.8)}" ry="${r1(geo.pies.ry * 0.7)}" fill="${geo.piel}" ${T(4)}/>` + dedos + tira;
      }).join('');
    },
  };

  // ───────────── peinados (alrededor de la cara) ─────────────
  // Gorrito de pelo sobre la frente, con flequillo (va en la capa "flequillo": encima de la cara, debajo de cejas y ojos).
  function casco(geo, c, { raya = 0, picos = 0, alto = 1 } = {}) {
    const { cx, cy, rx, ry } = geo.cara;
    const top = cy - ry * (1.08 + 0.12 * (alto - 1));
    const lado = cy - ry * 0.15;
    const frente = cy - ry * 0.48;
    let borde = '';
    if (picos) {
      const n = picos;
      for (let i = n; i >= 0; i--) {
        const x = cx - rx * 0.92 + (rx * 1.84 * i) / n;
        borde += ` L${r1(x)} ${r1(frente + (i % 2 ? -22 : 10))}`;
      }
    } else {
      borde = ` Q${r1(cx + rx * 0.4 + raya * rx * 0.3)} ${r1(frente - 30)} ${r1(cx + raya * rx * 0.35)} ${r1(frente + 6)} Q${r1(cx - rx * 0.5)} ${r1(frente - 20)} ${r1(cx - rx * 0.95)} ${r1(lado)}`;
    }
    return `<path d="M${r1(cx - rx * 1.04)} ${r1(lado + 20)} C${r1(cx - rx * 1.1)} ${r1(top + ry * 0.1)} ${r1(cx - rx * 0.4)} ${r1(top)} ${r1(cx)} ${r1(top)} C${r1(cx + rx * 0.4)} ${r1(top)} ${r1(cx + rx * 1.1)} ${r1(top + ry * 0.1)} ${r1(cx + rx * 1.04)} ${r1(lado + 20)}${borde} Z" fill="${c}" ${T()}/>` +
      `<path d="M${r1(cx - rx * 0.45)} ${r1(top + ry * 0.18)} Q${r1(cx)} ${r1(top + ry * 0.05)} ${r1(cx + rx * 0.35)} ${r1(top + ry * 0.16)}" fill="none" stroke="${claro(c, 0.3)}" stroke-width="7" stroke-linecap="round" opacity=".8"/>`;
  }
  // Melena detrás de la cabeza, hasta `largo` (y); con `ondas`, líneas onduladas encima.
  function melena(geo, c, largo, ondas = false) {
    const { cx, cy, rx, ry } = geo.cara;
    const w = rx * 1.28;
    const forma = `<path d="M${r1(cx - rx * 1.05)} ${r1(cy - ry * 0.5)} C${r1(cx - rx * 1.2)} ${r1(cy - ry * 1.3)} ${r1(cx + rx * 1.2)} ${r1(cy - ry * 1.3)} ${r1(cx + rx * 1.05)} ${r1(cy - ry * 0.5)} L${r1(cx + w)} ${r1(cy)} L${r1(cx + w)} ${r1(largo)} Q${r1(cx)} ${r1(largo + 30)} ${r1(cx - w)} ${r1(largo)} L${r1(cx - w)} ${r1(cy)} Z" fill="${c}" ${T()}/>`;
    if (!ondas) return forma;
    const paso = (largo - cy) / 6;
    const onda = (x) => `<path d="M${r1(x)} ${r1(cy)} q18 ${r1(paso / 2)} 0 ${r1(paso)} t0 ${r1(paso)} t0 ${r1(paso)} t0 ${r1(paso)} t0 ${r1(paso)}" fill="none" stroke="${claro(c)}" stroke-width="6" stroke-linecap="round"/>`;
    return forma + onda(cx - w + 26) + onda(cx + w - 44);
  }

  const PEINADOS = {
    'suelto-brillante': (geo, c) => ({ 'pelo-atras': melena(geo, c, geo.cuelloY + (geo.cintura.y - geo.cuelloY) * 0.55), flequillo: casco(geo, c, { raya: 0.5 }) }),
    ondas: (geo, c) => ({ 'pelo-atras': melena(geo, c, geo.cuelloY + (geo.cintura.y - geo.cuelloY) * 0.7, true), flequillo: casco(geo, c, { raya: -0.4 }) }),
    chongo: (geo, c) => {
      const { cx, cy, ry } = geo.cara;
      const top = cy - ry * 1.08;
      return {
        'pelo-atras': `<circle cx="${r1(cx)}" cy="${r1(top - 30)}" r="${r1(geo.cara.rx * 0.42)}" fill="${c}" ${T()}/><path d="M${r1(cx - 30)} ${r1(top - 30)} q30 -26 60 0" fill="none" stroke="${claro(c)}" stroke-width="6"/>`,
        flequillo: casco(geo, c, { raya: 0 }),
      };
    },
    coleta: (geo, c) => {
      const { cx, cy, rx, ry } = geo.cara;
      return {
        'pelo-atras': `<path d="M${r1(cx + rx * 0.5)} ${r1(cy - ry * 0.9)} C${r1(cx + rx * 1.6)} ${r1(cy - ry * 1.2)} ${r1(cx + rx * 1.7)} ${r1(cy + ry * 0.4)} ${r1(cx + rx * 1.2)} ${r1(cy + ry * 1.1)} C${r1(cx + rx * 1.3)} ${r1(cy + ry * 0.3)} ${r1(cx + rx * 1.1)} ${r1(cy - ry * 0.4)} ${r1(cx + rx * 0.6)} ${r1(cy - ry * 0.6)} Z" fill="${c}" ${T()}/>`,
        flequillo: casco(geo, c, { raya: 0.6 }) + `<ellipse cx="${r1(cx + rx * 0.62)}" cy="${r1(cy - ry * 0.82)}" rx="18" ry="12" fill="#FF4B6E" ${T(4)}/>`,
      };
    },
    corto: (geo, c) => ({ flequillo: casco(geo, c, { raya: 0.6, alto: 0.95 }) }),
    copete: (geo, c) => {
      const { cx, cy, rx, ry } = geo.cara;
      return {
        flequillo: casco(geo, c, { raya: 0.2, alto: 1 }) +
          `<path d="M${r1(cx - rx * 0.7)} ${r1(cy - ry * 0.95)} C${r1(cx - rx * 0.5)} ${r1(cy - ry * 1.55)} ${r1(cx + rx * 0.7)} ${r1(cy - ry * 1.55)} ${r1(cx + rx * 0.8)} ${r1(cy - ry * 0.95)} Z" fill="${c}" ${T()}/>` +
          `<path d="M${r1(cx - rx * 0.4)} ${r1(cy - ry * 1.25)} q${r1(rx * 0.5)} -30 ${r1(rx)} 0" fill="none" stroke="${claro(c)}" stroke-width="7" stroke-linecap="round"/>`,
      };
    },
    rizado: (geo, c) => {
      const { cx, cy, rx, ry } = geo.cara;
      const rizos = [];
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (1.05 + (i / 10) * 0.9);
        rizos.push([cx + Math.cos(a) * rx * 0.98, cy - ry * 0.2 + Math.sin(a) * ry * 0.98]);
      }
      return {
        flequillo: rizos.map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(rx * 0.3)}" fill="${c}" ${T(5)}/>`).join('') +
          rizos.map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(rx * 0.3 - 4)}" fill="${c}"/>`).join(''),
      };
    },
    // ───── glow-down ─────
    electrocutado: (geo, c) => {
      const { cx, cy, rx, ry } = geo.cara;
      const pts = [];
      const n = 26;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 0.8 + (i / (n - 1)) * Math.PI * 1.4;
        const r = i % 2 ? rx * 1.18 : rx * (1.6 + 0.15 * Math.sin(i * 1.7));
        pts.push(`${r1(cx + Math.cos(a) * r)},${r1(cy - ry * 0.25 + Math.sin(a) * r * (ry / rx))}`);
      }
      const chispa = (x, y, g) => `<path d="M${r1(x)} ${r1(y)} l14 -18 l-4 14 l16 -6 l-14 20 l4 -14 Z" fill="#FFE066" ${T(3)} transform="rotate(${g} ${r1(x)} ${r1(y)})"/>`;
      return {
        'pelo-atras': `<polygon points="${pts.join(' ')}" fill="${c}" ${T()}/>`,
        flequillo: casco(geo, c, { picos: 10 }) + chispa(cx - rx * 1.3, cy - ry * 1.1, -20) + chispa(cx + rx * 1.25, cy - ry * 1.2, 15),
      };
    },
    escoba: (geo, c) => {
      const { cx, cy, rx, ry } = geo.cara;
      const pts = [];
      const n = 44;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 0.75 + (i / (n - 1)) * Math.PI * 1.5;
        const r = i % 2 ? rx * 1.15 : rx * (1.32 + 0.22 * Math.abs(Math.sin(i * 2.3)));
        pts.push(`${r1(cx + Math.cos(a) * r)},${r1(cy - ry * 0.15 + Math.sin(a) * r * (ry / rx))}`);
      }
      return {
        'pelo-atras': `<polygon points="${pts.join(' ')}" fill="${c}" ${T()}/>`,
        flequillo: casco(geo, c, { picos: 14 }) + `<path d="M${r1(cx - rx * 0.3)} ${r1(cy - ry * 1.1)} q-20 -60 10 -96 M${r1(cx + rx * 0.2)} ${r1(cy - ry * 1.1)} q30 -56 -4 -104" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"/>`,
      };
    },
  };

  // ───────────── extras ─────────────
  const ojosY = (geo) => geo.ojosY;
  const EXTRAS = {
    'lentes-sol': (geo) => {
      const { cx, rx } = geo.cara;
      const y = ojosY(geo);
      const l = (x) => `<rect x="${r1(x - rx * 0.36)}" y="${r1(y - 26)}" width="${r1(rx * 0.72)}" height="52" rx="22" fill="rgba(28,20,16,0.88)" stroke="#FF4B6E" stroke-width="7"/><path d="M${r1(x - rx * 0.22)} ${r1(y - 12)} h${r1(rx * 0.16)}" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
      return l(cx - rx * 0.42) + l(cx + rx * 0.42) + `<path d="M${r1(cx - rx * 0.06)} ${r1(y - 6)} h${r1(rx * 0.12)}" stroke="#FF4B6E" stroke-width="7" stroke-linecap="round"/>`;
    },
    collar: (geo) => {
      const { cx } = geo.cara;
      const y = geo.cuelloY + 10;
      const perlas = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        perlas.push(`<circle cx="${r1(cx - 70 + 140 * t)}" cy="${r1(y + Math.sin(t * Math.PI) * 50)}" r="8" fill="#FFF3D6" ${T(2.5)}/>`);
      }
      return perlas.join('');
    },
    corona: (geo) => {
      const { cx, cy, rx, ry } = geo.cara;
      const y = cy - ry * 1.1;
      const w = rx * 0.9;
      return `<path d="M${r1(cx - w / 2)} ${r1(y)} L${r1(cx - w / 2)} ${r1(y - 44)} L${r1(cx - w / 4)} ${r1(y - 18)} L${r1(cx)} ${r1(y - 56)} L${r1(cx + w / 4)} ${r1(y - 18)} L${r1(cx + w / 2)} ${r1(y - 44)} L${r1(cx + w / 2)} ${r1(y)} Z" fill="#F2B705" ${T(5)}/>` +
        `<circle cx="${r1(cx)}" cy="${r1(y - 18)}" r="8" fill="#FF4B6E" ${T(3)}/>`;
    },
    gorra: (geo) => {
      const { cx, cy, rx, ry } = geo.cara;
      const y = cy - ry * 0.55;
      return `<g data-sombrero="1"><path d="M${r1(cx - rx * 1.02)} ${r1(y)} C${r1(cx - rx)} ${r1(cy - ry * 1.4)} ${r1(cx + rx)} ${r1(cy - ry * 1.4)} ${r1(cx + rx * 1.02)} ${r1(y)} Z" fill="#3C78D8" ${T()}/>` +
        `<path d="M${r1(cx + rx * 0.3)} ${r1(y)} Q${r1(cx + rx * 1.4)} ${r1(y - 10)} ${r1(cx + rx * 1.5)} ${r1(y + 18)} L${r1(cx + rx * 0.3)} ${r1(y + 14)} Z" fill="#2B5BB5" ${T(5)}/>` +
        `<circle cx="${r1(cx)}" cy="${r1(cy - ry * 1.2)}" r="9" fill="#2B5BB5" ${T(3)}/></g>`;
    },
    // Si la ropa ya trae corbata o moñito (un traje), el corbatín no se dibuja: nunca los dos.
    'mono-corbata': (geo, estado, info) => {
      if (estado && info && info.conCorbata.has(estado.piezas.ropa.id)) return '';
      const { cx } = geo.cara;
      const y = geo.cuelloY + 12;
      return `<g data-corbatin="1"><path d="M${r1(cx)} ${r1(y)} l-30 -16 l0 32 Z M${r1(cx)} ${r1(y)} l30 -16 l0 32 Z" fill="#E03131" ${T(4)}/><circle cx="${r1(cx)}" cy="${r1(y)}" r="8" fill="#E03131" ${T(3)}/></g>`;
    },
    // Cadena dorada con medallón.
    cadena: (geo) => {
      const { cx } = geo.cara;
      const y = geo.cuelloY + 6;
      const d = `M${r1(cx - 60)} ${r1(y)} Q${r1(cx)} ${r1(y + 90)} ${r1(cx + 60)} ${r1(y)}`;
      return `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F2B705" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 4"/>` +
        `<circle cx="${r1(cx)}" cy="${r1(y + 54)}" r="16" fill="#F2B705" ${T(4)}/><polygon points="${G.estrella(cx, y + 54, 9, 4)}" fill="#FFF3D6"/>`;
    },
    // ───── glow-down ─────
    barro: (geo) => {
      const { cx, cy, rx, ry } = geo.cara;
      return D.barro({ x: cx - rx * 0.8, y: cy - ry * 0.4, w: rx * 1.6, h: ry * 1.1 }) +
        D.barro({ x: cx - geo.cadera.ancho / 2, y: geo.cuelloY + 40, w: geo.cadera.ancho, h: geo.piernas.y1 - geo.cuelloY - 80 });
    },
    manchas: (geo) => D.manchas({ x: geo.cara.cx - geo.cadera.ancho / 2 + 10, y: geo.cuelloY + 40, w: geo.cadera.ancho - 20, h: geo.cintura.y - geo.cuelloY - 20 }),
    chicle: (geo) => D.chicle({ x: geo.cara.cx - geo.cara.rx * 1.05, y: geo.cara.cy - geo.cara.ry * 1.05, w: 90, h: 90 }),
    nido: (geo) => D.nido({ cx: geo.cara.cx, cy: geo.cara.cy - geo.cara.ry * 0.12, rx: geo.cara.rx, ry: geo.cara.ry }),
    // Los garabatos del anuario (Valeria): cuernos, bigote y cola en plumón rojo.
    anuario: (geo) => {
      const { cx, cy, rx, ry } = geo.cara;
      const ROJO = 'fill="none" stroke="#E03131" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"';
      const cuerno = (s) => `<path d="M${r1(cx + s * rx * 0.35)} ${r1(cy - ry * 0.95)} Q${r1(cx + s * rx * 0.55)} ${r1(cy - ry * 1.5)} ${r1(cx + s * rx * 0.8)} ${r1(cy - ry * 1.55)} Q${r1(cx + s * rx * 0.62)} ${r1(cy - ry * 1.25)} ${r1(cx + s * rx * 0.7)} ${r1(cy - ry * 0.9)}" ${ROJO}/>`;
      const bigote = `<path d="M${r1(cx)} ${r1(geo.bocaY - 30)} q-30 -18 -60 0 q-14 10 -4 18 M${r1(cx)} ${r1(geo.bocaY - 30)} q30 -18 60 0 q14 10 4 18" ${ROJO}/>`;
      const x0 = cx + geo.cadera.ancho / 2;
      const y0 = geo.cintura.y + 20;
      const cola = `<path d="M${r1(x0)} ${r1(y0)} q70 20 50 90 q-20 60 40 80" ${ROJO}/><path d="M${r1(x0 + 78)} ${r1(y0 + 168)} l26 18 l-30 12 Z" fill="#E03131" stroke="#E03131" stroke-width="6" stroke-linejoin="round"/>`;
      return `<g data-anuario="1">${cuerno(-1)}${cuerno(1)}${bigote}${cola}</g>`;
    },
  };

  // ───────────── el juego de piezas de un personaje ─────────────
  // receta = {
  //   peloColores, pelo: { sube: [tipo, tipo], baja: ['electrocutado', 'escoba'] },
  //   ropa: { sube: [[id, tipo, paleta, opciones?], ...], baja: ['pijama-barro', 'remendada'], lujo: [id, nombre, tipo, paleta, opciones] | null },
  //   zapatos: { sube: 'botines' }, extras: { sube: [tipo, tipo, tipo], baja: ['barro', 'manchas', 'chicle', 'nido', ...] },
  //   botarga: 'fideos' | 'fideo' | 'tenis', nombres: { id: 'Nombre visible' }
  // }
  const NOMBRES = {
    'suelto-brillante': 'Suelto y brillante', ondas: 'Ondas', chongo: 'Chongo alto', coleta: 'Coleta de lado', corto: 'Corte de lado', copete: 'Copete', rizado: 'Rizos definidos',
    electrocutado: 'Electrocutado', escoba: 'Pelo de escoba',
    'vestido-fiesta': 'Vestido de fiesta', 'vestido-largo': 'Vestido largo', casual: 'Casual', deportivo: 'Deportivo', 'camisa-elegante': 'Camisa elegante', traje: 'Traje',
    guayabera: 'Guayabera', 'chaqueta-chef': 'Chaqueta de chef', chandal: 'Chándal',
    'pijama-barro': 'Pijama con barro', remendada: 'Ropa remendada',
    botines: 'Botines', chancletas: 'Chancletas desparejas',
    'lentes-sol': 'Lentes de sol', collar: 'Collar de perlas', cadena: 'Cadena dorada', corona: 'Corona', gorra: 'Gorra', 'mono-corbata': 'Corbatín',
    barro: 'Con barro', manchas: 'Manchas de salsa', chicle: 'Chicle en el pelo', nido: 'Nido en la cabeza', anuario: 'Garabatos del anuario',
  };

  function crearPiezas(geo, receta) {
    const nombre = (id) => (receta.nombres && receta.nombres[id]) || NOMBRES[id] || id;
    const piezas = [];
    const agregar = (p) => piezas.push(p);
    // las piezas de ropa que ya traen corbata o moñito (para no ponerles también el corbatín)
    const conCorbata = new Set(
      [...receta.ropa.sube, ...(receta.ropa.lujo ? [[receta.ropa.lujo[0], receta.ropa.lujo[2], null, receta.ropa.lujo[4]]] : [])]
        .filter(([, tipo, , op]) => tipo === 'traje' && (!op || op.corbata !== null))
        .map(([id]) => id),
    );

    for (const [rumbo, tipos] of Object.entries(receta.pelo)) {
      for (const tipo of tipos) agregar({ id: tipo, ranura: 'pelo', nombre: nombre(tipo), rumbo, colores: receta.peloColores, dibujar: (c) => PEINADOS[tipo](geo, c || receta.peloColores[0]) });
    }
    for (const [id, tipo, paleta, opciones] of receta.ropa.sube) {
      agregar({ id, ranura: 'ropa', nombre: nombre(id), rumbo: 'sube', colores: paleta, dibujar: (c) => ROPA[tipo](geo, c || paleta[0], opciones) });
    }
    for (const tipo of receta.ropa.baja) {
      const paleta = tipo === 'pijama-barro' ? PASTEL : DESASTRE;
      agregar({ id: tipo, ranura: 'ropa', nombre: nombre(tipo), rumbo: 'baja', colores: paleta, dibujar: (c) => ROPA[tipo](geo, c || paleta[0]) });
    }
    const cuerpo = { x: geo.cara.cx - geo.cadera.ancho * 0.65, y: geo.cuelloY - 8, w: geo.cadera.ancho * 1.3, h: geo.pies.izq[1] + geo.pies.ry - geo.cuelloY + 4 };
    agregar({
      id: 'botarga', ranura: 'ropa', nombre: receta.nombres && receta.nombres.botarga ? receta.nombres.botarga : 'Botarga', rumbo: 'baja', especial: true, colores: BOTARGA_POR_TIPO[receta.botarga],
      dibujar: (c) => ({ ropa: D.botarga(receta.botarga, cuerpo, c || BOTARGA_POR_TIPO[receta.botarga][0]) }),
    });
    if (receta.ropa.lujo) {
      const [id, nombreLujo, tipo, paleta, opciones] = receta.ropa.lujo;
      agregar({ id, ranura: 'ropa', nombre: nombreLujo, rumbo: 'sube', especial: true, colores: paleta, dibujar: (c) => ROPA[tipo](geo, c || paleta[0], opciones) });
    }
    agregar({ id: receta.zapatos.sube, ranura: 'zapatos', nombre: nombre(receta.zapatos.sube), rumbo: 'sube', colores: ZAPATOS, dibujar: (c) => ({ zapatos: ZAP[receta.zapatos.sube](geo, c || ZAPATOS[0]) }) });
    agregar({ id: 'chancletas', ranura: 'zapatos', nombre: nombre('chancletas'), rumbo: 'baja', colores: ['#FFCE2E', '#5BC8F5', '#FF4B6E', '#2FB57E', '#7C5CFA'], dibujar: (c) => ({ zapatos: ZAP.chancletas(geo, c || '#FFCE2E') }) });
    for (const [rumbo, tipos] of Object.entries(receta.extras)) {
      for (const tipo of tipos) agregar({ id: tipo, ranura: 'extras', nombre: nombre(tipo), rumbo, colores: null, dibujar: (c, e) => ({ extras: EXTRAS[tipo](geo, e, { conCorbata }) }) });
    }
    return piezas;
  }

  const api = { crearPiezas, piernasDePiel, ROPA, PEINADOS, EXTRAS, ZAP, VIVOS, ELEGANTE, PASTEL, DESASTRE, ZAPATOS, BOTARGA };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).vestuario = api;
  }
})(globalThis);
