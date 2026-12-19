// piezas/desastre.js — dibujos de glow-down que comparten todos los personajes: barro, manchas, chicle, nido y botarga.
// Cada uno recibe una caja { x, y, w, h } (o la cabeza { cx, cy, rx, ry }) en el espacio del personaje y devuelve SVG.
// Nunca cambian el cuerpo: son cosas encima (manchas) o ropa (la botarga).
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;
  const { TINTA, trazo, mezclar } = G;

  const r1 = (n) => Math.round(n * 10) / 10;
  // Pseudoazar fijo: el mismo dibujo siempre.
  const azar = (n) => {
    const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  // Mancha de bordes irregulares (curvas suaves entre puntos medios).
  function borron(cx, cy, r, semilla, puntas = 9) {
    const pts = [];
    for (let i = 0; i < puntas; i++) {
      const a = (i / puntas) * Math.PI * 2;
      const rr = r * (0.72 + 0.45 * azar(semilla * 31 + i));
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    const medio = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = `M${medio(pts[puntas - 1], pts[0]).map(r1).join(' ')}`;
    for (let i = 0; i < puntas; i++) {
      const p = pts[i];
      const m = medio(p, pts[(i + 1) % puntas]);
      d += ` Q${r1(p[0])} ${r1(p[1])} ${r1(m[0])} ${r1(m[1])}`;
    }
    return d + ' Z';
  }

  // ───────────── barro ─────────────
  const BARRO = '#7A4E2D';
  function barro(caja) {
    const k = Math.min(caja.w, caja.h);
    const salpicones = [[0.2, 0.18, 0.11], [0.72, 0.3, 0.09], [0.4, 0.6, 0.13], [0.82, 0.74, 0.08], [0.16, 0.86, 0.1]];
    return `<g data-barro="1">${salpicones
      .map(([fx, fy, fr], i) => {
        const cx = caja.x + caja.w * fx;
        const cy = caja.y + caja.h * fy;
        const r = k * fr;
        const gota = `<path d="M${r1(cx - r * 0.25)} ${r1(cy + r * 0.6)} Q${r1(cx - r * 0.2)} ${r1(cy + r * 1.5)} ${r1(cx)} ${r1(cy + r * 1.6)} Q${r1(cx + r * 0.2)} ${r1(cy + r * 1.5)} ${r1(cx + r * 0.25)} ${r1(cy + r * 0.6)} Z" fill="${BARRO}" ${trazo(3)}/>`;
        const puntitos = [0, 1, 2].map((j) => `<circle cx="${r1(cx + (azar(i * 7 + j) - 0.5) * r * 3)}" cy="${r1(cy + (azar(i * 11 + j) - 0.5) * r * 3)}" r="${r1(r * 0.16)}" fill="${BARRO}"/>`).join('');
        return `<path d="${borron(cx, cy, r, i + 1)}" fill="${BARRO}" ${trazo(3.5)}/>${i % 2 ? gota : ''}${puntitos}<ellipse cx="${r1(cx - r * 0.3)}" cy="${r1(cy - r * 0.3)}" rx="${r1(r * 0.28)}" ry="${r1(r * 0.16)}" fill="#A0703F"/>`;
      })
      .join('')}</g>`;
  }

  // ───────────── manchas: café, salsa, mostaza y pasta de dientes ─────────────
  function manchas(caja) {
    const k = Math.min(caja.w, caja.h);
    const en = (fx, fy) => [caja.x + caja.w * fx, caja.y + caja.h * fy];
    const [cx1, cy1] = en(0.26, 0.3);
    const [cx2, cy2] = en(0.7, 0.55);
    const [cx3, cy3] = en(0.78, 0.18);
    const [cx4, cy4] = en(0.42, 0.82);
    const cafe = `<circle cx="${r1(cx1)}" cy="${r1(cy1)}" r="${r1(k * 0.09)}" fill="#8B5A2B" fill-opacity=".35" stroke="#8B5A2B" stroke-width="6"/>`;
    const salsa = `<path d="${borron(cx2, cy2, k * 0.1, 5, 11)}" fill="#D9342B" ${trazo(3)}/><circle cx="${r1(cx2 + k * 0.14)}" cy="${r1(cy2 - k * 0.06)}" r="${r1(k * 0.025)}" fill="#D9342B"/>`;
    const mostaza = `<path d="${borron(cx3, cy3, k * 0.06, 9, 7)}" fill="#E0B000" ${trazo(3)}/>`;
    const pasta = `<path d="M${r1(cx4 - k * 0.1)} ${r1(cy4)} q${r1(k * 0.05)} ${r1(-k * 0.05)} ${r1(k * 0.1)} 0 t${r1(k * 0.1)} 0" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/><path d="M${r1(cx4 - k * 0.1)} ${r1(cy4)} q${r1(k * 0.05)} ${r1(-k * 0.05)} ${r1(k * 0.1)} 0 t${r1(k * 0.1)} 0" fill="none" stroke="#5BC8F5" stroke-width="3" stroke-linecap="round"/>`;
    return `<g data-manchas="1">${cafe}${salsa}${mostaza}${pasta}</g>`;
  }

  // ───────────── chicle pegado ─────────────
  function chicle(caja) {
    const cx = caja.x + caja.w / 2;
    const cy = caja.y + caja.h / 2;
    const r = Math.min(caja.w, caja.h) * 0.32;
    const hilos = `<path d="M${r1(cx - r)} ${r1(cy + r * 0.4)} Q${r1(cx - r * 1.3)} ${r1(cy + r * 1.3)} ${r1(cx - r * 0.8)} ${r1(cy + r * 1.7)} M${r1(cx + r * 0.6)} ${r1(cy + r * 0.8)} Q${r1(cx + r * 0.7)} ${r1(cy + r * 1.5)} ${r1(cx + r * 1.1)} ${r1(cy + r * 1.8)}" fill="none" stroke="#FF8FAB" stroke-width="5" stroke-linecap="round"/>`;
    return `<g data-chicle="1">${hilos}<path d="${borron(cx, cy, r, 3, 8)}" fill="#FF8FAB" ${trazo(4)}/>` +
      `<circle cx="${r1(cx + r * 0.7)}" cy="${r1(cy - r * 0.7)}" r="${r1(r * 0.75)}" fill="#FFC2D4" ${trazo(4)}/>` +
      `<ellipse cx="${r1(cx + r * 0.5)}" cy="${r1(cy - r * 0.95)}" rx="${r1(r * 0.2)}" ry="${r1(r * 0.12)}" fill="#FFFFFF"/></g>`;
  }

  // ───────────── nido en la cabeza ─────────────
  function nido(cabeza) {
    const cx = cabeza.cx;
    const cy = cabeza.cy - cabeza.ry * 0.92;
    const w = cabeza.rx * 1.25;
    const h = cabeza.ry * 0.36;
    const ramitas = [];
    for (let i = 0; i < 12; i++) {
      const x0 = cx - w / 2 + (w * i) / 11;
      const inc = (azar(i + 3) - 0.5) * 60;
      ramitas.push(`M${r1(x0 - 14)} ${r1(cy + h * (0.1 + azar(i) * 0.5))} l${r1(28 + inc * 0.2)} ${r1(-18 + inc * 0.4)}`);
    }
    const huevos = `<ellipse cx="${r1(cx - w * 0.12)}" cy="${r1(cy - h * 0.08)}" rx="${r1(w * 0.08)}" ry="${r1(h * 0.32)}" fill="#9AD6F2" ${trazo(3.5)}/>` +
      `<ellipse cx="${r1(cx + w * 0.1)}" cy="${r1(cy - h * 0.12)}" rx="${r1(w * 0.08)}" ry="${r1(h * 0.32)}" fill="#B8E3F5" ${trazo(3.5)}/>`;
    const cuenco = `<path d="M${r1(cx - w / 2)} ${r1(cy)} Q${r1(cx - w / 2)} ${r1(cy + h)} ${r1(cx)} ${r1(cy + h)} Q${r1(cx + w / 2)} ${r1(cy + h)} ${r1(cx + w / 2)} ${r1(cy)} Q${r1(cx)} ${r1(cy + h * 0.35)} ${r1(cx - w / 2)} ${r1(cy)} Z" fill="#A0703F" ${trazo(5)}/>`;
    const borde = `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(w / 2)}" ry="${r1(h * 0.28)}" fill="#6B4226" ${trazo(5)}/>`;
    return `<g data-nido="1">${borde}${huevos}${cuenco}<path d="${ramitas.join(' ')}" fill="none" stroke="#5B3A1E" stroke-width="5" stroke-linecap="round"/></g>`;
  }

  // ───────────── botarga (disfraz inflable): tapa el cuerpo del cuello a los pies ─────────────
  const brillo = (d) => `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity=".55"/>`;

  function vasoDeFideos({ x, y, w, h }, color) {
    const cx = x + w / 2;
    const arriba = y + h * 0.05;
    const abajo = y + h;
    const ancho = (t) => (w / 2) * (1 - 0.22 * t); // se angosta hacia abajo
    const xi = (t) => cx - ancho(t);
    const xd = (t) => cx + ancho(t);
    const yt = (t) => arriba + (abajo - arriba) * t;
    // fondo plano hasta el borde de abajo de la caja: tapa los zapatos
    const vaso = `<path d="M${r1(xi(0))} ${r1(yt(0))} L${r1(xd(0))} ${r1(yt(0))} L${r1(xd(1))} ${r1(yt(1) - 16)} Q${r1(xd(1))} ${r1(yt(1))} ${r1(xd(1) - 16)} ${r1(yt(1))} L${r1(xi(1) + 16)} ${r1(yt(1))} Q${r1(xi(1))} ${r1(yt(1))} ${r1(xi(1))} ${r1(yt(1) - 16)} Z" fill="#FFFFFF" ${trazo(7)}/>`;
    const banda = `<path d="M${r1(xi(0.42))} ${r1(yt(0.42))} L${r1(xd(0.42))} ${r1(yt(0.42))} L${r1(xd(0.62))} ${r1(yt(0.62))} L${r1(xi(0.62))} ${r1(yt(0.62))} Z" fill="${color}" ${trazo(6)}/>`;
    const tazon = `<circle cx="${r1(cx)}" cy="${r1(yt(0.52))}" r="${r1(w * 0.09)}" fill="#FFFFFF" ${trazo(5)}/><path d="M${r1(cx - w * 0.05)} ${r1(yt(0.52))} q${r1(w * 0.025)} ${r1(-w * 0.04)} ${r1(w * 0.05)} 0 t${r1(w * 0.05)} 0" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
    const fideos = [0.12, 0.3, 0.5, 0.7, 0.88]
      .map((f, i) => `<path d="M${r1(xi(0) + w * f)} ${r1(yt(0) + 6)} q${r1(w * 0.03)} ${-34 - (i % 2) * 14} ${r1(w * 0.06)} 0 t${r1(w * 0.05)} 0" fill="none" stroke="#1C1410" stroke-width="13" stroke-linecap="round"/><path d="M${r1(xi(0) + w * f)} ${r1(yt(0) + 6)} q${r1(w * 0.03)} ${-34 - (i % 2) * 14} ${r1(w * 0.06)} 0 t${r1(w * 0.05)} 0" fill="none" stroke="#F2D16B" stroke-width="7" stroke-linecap="round"/>`)
      .join('');
    const palillos = `<path d="M${r1(xd(0) - w * 0.12)} ${r1(yt(0.12))} L${r1(xd(0) + w * 0.08)} ${r1(yt(0) - h * 0.14)} M${r1(xd(0) - w * 0.2)} ${r1(yt(0.1))} L${r1(xd(0) - w * 0.02)} ${r1(yt(0) - h * 0.17)}" stroke="${TINTA}" stroke-width="15" stroke-linecap="round"/>` +
      `<path d="M${r1(xd(0) - w * 0.12)} ${r1(yt(0.12))} L${r1(xd(0) + w * 0.08)} ${r1(yt(0) - h * 0.14)} M${r1(xd(0) - w * 0.2)} ${r1(yt(0.1))} L${r1(xd(0) - w * 0.02)} ${r1(yt(0) - h * 0.17)}" stroke="#D9A441" stroke-width="8" stroke-linecap="round"/>`;
    const borde = `<rect x="${r1(xi(0) - 8)}" y="${r1(yt(0) - 10)}" width="${r1(w + 16)}" height="30" rx="15" fill="${mezclar(color, '#FFFFFF', 0.55)}" ${trazo(6)}/>`;
    // patitas inflables del disfraz: tapan los zapatos que asoman por debajo del vaso
    const pata = (dx) => `<ellipse cx="${r1(cx + dx)}" cy="${r1(y + h - 26)}" rx="${r1(w * 0.24)}" ry="23" fill="${mezclar(color, '#FFFFFF', 0.55)}" ${trazo(6)}/>`;
    return pata(-w * 0.22) + pata(w * 0.22) + vaso + banda + tazon + palillos + borde + fideos + brillo(`M${r1(xi(0.1) + 30)} ${r1(yt(0.15))} Q${r1(xi(0.3) + 20)} ${r1(yt(0.32))} ${r1(xi(0.3) + 26)} ${r1(yt(0.38))}`);
  }

  function pajaritoGigante({ x, y, w, h }, color) {
    const cx = x + w / 2;
    const cy = y + h * 0.5;
    const rx = w * 0.5;
    const ry = h * 0.47;
    const oscuro = mezclar(color, '#000000', 0.18);
    const ala = (s) => `<path d="M${r1(cx + s * rx * 0.72)} ${r1(cy - ry * 0.35)} Q${r1(cx + s * rx * 1.18)} ${r1(cy)} ${r1(cx + s * rx * 0.86)} ${r1(cy + ry * 0.45)} Q${r1(cx + s * rx * 0.66)} ${r1(cy + ry * 0.1)} ${r1(cx + s * rx * 0.72)} ${r1(cy - ry * 0.35)} Z" fill="${oscuro}" ${trazo(6)}/>`;
    const pata = (dx) => `<path d="M${r1(cx + dx)} ${r1(y + h - 30)} l-26 30 M${r1(cx + dx)} ${r1(y + h - 30)} l0 32 M${r1(cx + dx)} ${r1(y + h - 30)} l26 30" stroke="#FF922B" stroke-width="12" stroke-linecap="round"/>`;
    const cola = `<path d="M${r1(cx - 30)} ${r1(cy + ry * 0.9)} L${r1(cx)} ${r1(y + h - 6)} L${r1(cx + 30)} ${r1(cy + ry * 0.9)} Z" fill="${oscuro}" ${trazo(5)}/>`;
    // cuerpo: un rectángulo muy redondeado (lleno arriba, para tapar el pecho entre los brazos)
    const arriba = y - 10;
    const abajo = y + h * 0.95;
    const radio = Math.min(w * 0.45, (abajo - arriba) / 2);
    return cola + pata(-rx * 0.35) + pata(rx * 0.35) +
      `<rect x="${r1(cx - rx)}" y="${r1(arriba)}" width="${r1(rx * 2)}" height="${r1(abajo - arriba)}" rx="${r1(radio)}" fill="${color}" ${trazo(7)}/>` +
      `<ellipse cx="${r1(cx)}" cy="${r1(cy + ry * 0.18)}" rx="${r1(rx * 0.55)}" ry="${r1(ry * 0.62)}" fill="#FFFFFF" fill-opacity=".85" ${trazo(4)}/>` +
      ala(-1) + ala(1) + brillo(`M${r1(cx - rx * 0.62)} ${r1(cy - ry * 0.5)} Q${r1(cx - rx * 0.4)} ${r1(cy - ry * 0.8)} ${r1(cx - rx * 0.1)} ${r1(cy - ry * 0.86)}`);
  }

  function tenisGigante({ x, y, w, h }, color) {
    const cx = x + w / 2;
    const ca = w * 0.42; // medio ancho de la caña (tapa el torso entre los brazos)
    const suela = y + h - 34;
    const cana = `<path d="M${r1(cx - ca)} ${r1(y + h * 0.04)} L${r1(cx + ca)} ${r1(y + h * 0.04)} L${r1(cx + ca + 10)} ${r1(suela - h * 0.2)} Q${r1(cx + w * 0.5)} ${r1(suela - h * 0.2)} ${r1(cx + w * 0.5)} ${r1(suela)} L${r1(cx - ca - 20)} ${r1(suela)} Z" fill="${color}" ${trazo(7)}/>`;
    const suelaDib = `<rect x="${r1(cx - ca - 30)}" y="${r1(suela - 6)}" width="${r1(ca + w * 0.5 + 40)}" height="40" rx="18" fill="#FFFFFF" ${trazo(7)}/>` +
      `<path d="M${r1(cx - ca - 10)} ${r1(suela + 22)} H${r1(cx + w * 0.5)}" stroke="#CED4DA" stroke-width="5" stroke-dasharray="14 10"/>`;
    const punta = `<path d="M${r1(cx + ca * 0.4)} ${r1(suela - h * 0.12)} Q${r1(cx + w * 0.55)} ${r1(suela - h * 0.14)} ${r1(cx + w * 0.58)} ${r1(suela - 8)}" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>`;
    const cordones = [0.16, 0.28, 0.4, 0.52]
      .map((t) => `<path d="M${r1(cx - ca * 0.55)} ${r1(y + h * t)} L${r1(cx + ca * 0.55)} ${r1(y + h * (t + 0.08))} M${r1(cx + ca * 0.55)} ${r1(y + h * t)} L${r1(cx - ca * 0.55)} ${r1(y + h * (t + 0.08))}" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>`)
      .join('');
    const rayo = `<polygon points="${[[0.02, 0.6], [-0.1, 0.74], [0.0, 0.74], [-0.08, 0.86], [0.1, 0.7], [0.0, 0.7], [0.08, 0.6]].map(([fx, fy]) => `${r1(cx + w * fx)},${r1(y + h * fy)}`).join(' ')}" fill="#FFCE2E" ${trazo(5)}/>`;
    const borde = `<rect x="${r1(cx - ca - 6)}" y="${r1(y + h * 0.02)}" width="${r1(ca * 2 + 12)}" height="34" rx="16" fill="${mezclar(color, '#FFFFFF', 0.5)}" ${trazo(6)}/>`;
    return cana + suelaDib + punta + cordones + rayo + borde + brillo(`M${r1(cx - ca + 24)} ${r1(y + h * 0.12)} L${r1(cx - ca + 20)} ${r1(y + h * 0.5)}`);
  }

  const BOTARGAS = { fideos: vasoDeFideos, fideo: pajaritoGigante, tenis: tenisGigante };
  const COLOR_BOTARGA = { fideos: '#E03131', fideo: '#74C0FC', tenis: '#20C997' };

  function botarga(tipo, cuerpo, color = COLOR_BOTARGA[tipo]) {
    const dibujar = BOTARGAS[tipo];
    if (!dibujar) throw new Error('botarga desconocida');
    return `<g data-botarga="1">${dibujar(cuerpo, color)}</g>`;
  }

  const api = { barro, manchas, chicle, nido, botarga, borron, COLOR_BOTARGA };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).desastre = api;
  }
})(globalThis);
