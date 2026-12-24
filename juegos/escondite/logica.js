// logica.js — "¡Que no te reconozca!": niveles, vista de Valeria, choques y caminos (sin dibujar nada).
// El piso de cada nivel mide 720 × 870. Un mueble se apoya en (x, y) = el centro de su borde de abajo.
(function (global) {
  'use strict';
  const ANCHO = 720, ALTO = 870, RADIO = 20, CELDA = 24;

  // base: lo que ocupa en el piso [ancho, fondo]. esconde: Camila se puede meter detrás.
  const MUEBLES = {
    perchero: { base: [164, 46], esconde: true },
    maniqui: { base: [70, 40], esconde: true },
    planta: { base: [78, 42], esconde: true },
    sofa: { base: [214, 58], esconde: true },
    mesaRedonda: { base: [160, 60], esconde: true },
    probador: { base: [150, 50], esconde: true },
    estante: { base: [210, 46] },
    mostrador: { base: [230, 62] },
    recepcion: { base: [230, 62] },
    mesaRegalos: { base: [190, 60] },
    sillaSalon: { base: [92, 50] },
    espejo: { base: [104, 34] },
    pastel: { base: [150, 58] },
  };

  // meta: segundos para la tercera estrella. ojo: qué tan rápido reconoce Valeria (1 = lo normal).
  // tareas: 'junta' (tocar todos los objetos) o 'espera' (quedarse un momento en un lugar). Van en orden.
  const NIVELES = [
    {
      id: 'tienda', dia: 19, cap: 20, nombre: 'Deportes Rayo', camila: 'camila-uniforme', vale: 'valeria', meta: 35, ojo: 0.72,
      dicho: 'Valeria entró a comprar cinta… ¡a tu trabajo!', pista: 'Junta las 3 cajas sin que te vea y sal por la puerta.',
      pared: { fondo: '#E3FBF1', raya: '#CFF5E7', zoclo: '#12b886', letrero: ['DEPORTES RAYO ⚡', '#20c997', '#fff'] }, piso: { a: '#E9ECEF', b: '#DEE2E6', tipo: 'loseta' },
      inicio: [360, 806], salida: 360, vel: 84, alcance: 270,
      muebles: [['estante', 128, 150], ['mostrador', 586, 170], ['perchero', 190, 470], ['perchero', 530, 470], ['maniqui', 70, 730], ['planta', 652, 730]],
      tareas: [{ tipo: 'junta', objeto: 'caja', puntos: [[620, 330], [92, 330], [360, 560]] }],
      ronda: [[360, 300], [640, 300], [640, 600], [360, 640], [80, 600], [80, 270], [250, 260]],
    },
    {
      id: 'despedida', dia: 21, cap: 22, nombre: 'La despedida', camila: 'camila-dulce', vale: 'valeria', meta: 40, ojo: 0.86,
      dicho: '«¿Y la de los lentes con cinta? ¿No vino?»', pista: 'Junta los 4 regalos. Si revientas un globo, Valeria va a ver qué fue.',
      pared: { fondo: '#FFD6E8', raya: '#FFC2DC', zoclo: '#ffffff', letrero: ['DESPEDIDA DE DANI', '#ffffff', '#FF4B6E'] }, piso: { a: '#D9A06B', b: '#C98F5F', tipo: 'madera' },
      inicio: [360, 810], salida: 360, vel: 98, alcance: 285,
      muebles: [['mesaRegalos', 130, 160], ['planta', 660, 150], ['sofa', 360, 430], ['mesaRedonda', 120, 620], ['mesaRedonda', 600, 620]],
      globos: [[250, 262], [480, 262], [360, 560], [238, 720], [486, 720]],
      tareas: [{ tipo: 'junta', objeto: 'regalo', puntos: [[60, 290], [660, 290], [360, 330], [660, 780]] }],
      ronda: [[360, 250], [650, 380], [650, 500], [360, 660], [70, 490], [70, 380]],
    },
    {
      id: 'boutique', dia: 22, cap: 23, nombre: 'La boutique', camila: 'camila-dulce', camila2: 'camila-rosa', vale: 'valeria', meta: 50,
      dicho: 'El vestido rosa te espera. Valeria también vino de compras.', pista: 'Agarra el vestido, póntelo en el probador y mírate en el espejo.',
      pared: { fondo: '#FFF0E0', raya: '#FFE3C7', zoclo: '#ffffff', letrero: ['✦ BOUTIQUE ✦', '#ffffff', '#D6336C'] }, piso: { a: '#D9B48A', b: '#CBA377', tipo: 'madera' },
      inicio: [360, 810], salida: 360, vel: 106, alcance: 290,
      muebles: [['probador', 104, 210], ['espejo', 636, 190], ['perchero', 360, 320], ['perchero', 170, 560], ['perchero', 550, 560], ['maniqui', 74, 760], ['maniqui', 646, 760]],
      tareas: [
        { tipo: 'junta', objeto: 'vestido', puntos: [[640, 420]] },
        { tipo: 'espera', texto: 'Póntelo', en: [104, 250], tiempo: 2.2, cambia: true, tapa: true },
        { tipo: 'espera', texto: 'Mírate', en: [636, 236], tiempo: 2 },
      ],
      ronda: [[360, 220], [520, 250], [660, 480], [360, 650], [60, 480], [250, 400], [250, 230]],
    },
    {
      id: 'cejas', dia: 26, cap: 27, nombre: 'Cejas Divinas', camila: 'camila-dulce', vale: 'valeria', meta: 45,
      dicho: '«Qué lindas pecas… ¿nos conocemos?»', pista: 'Se te cayeron los lentes de la óptica: junta los 5.',
      pared: { fondo: '#FFC9DE', raya: '#FFB8D2', zoclo: '#e599b7', letrero: ['CEJAS DIVINAS ✨', '#2B1B3D', '#FF8FAB'] }, piso: { a: '#ffffff', b: '#EFDDFB', tipo: 'cuadros' },
      inicio: [360, 810], salida: 360, vel: 122, alcance: 300,
      muebles: [['espejo', 90, 130], ['espejo', 630, 130], ['sillaSalon', 190, 300], ['sillaSalon', 530, 300], ['perchero', 360, 450], ['recepcion', 140, 620], ['planta', 650, 590], ['maniqui', 420, 700]],
      globos: [],
      tareas: [{ tipo: 'junta', objeto: 'lentes', puntos: [[60, 330], [660, 330], [360, 300], [60, 760], [640, 760]] }],
      ronda: [[360, 200], [620, 240], [600, 480], [560, 680], [300, 560], [80, 440], [90, 230]],
    },
    {
      id: 'boda', dia: 30, cap: 31, nombre: '¡La boda!', camila: 'camila-boda', vale: 'valeria-boda', meta: 0, final: true,
      dicho: 'Valeria trae pintura azul. Pero hoy… Camila no se esconde.', pista: '¡Al revés! Párate donde Valeria te vea hasta llegar al 100 %.',
      pared: { fondo: '#7048B6', raya: '#7D55C2', zoclo: '#ffffff', letrero: ['DANI 💍 SEBAS', '#ffffff', '#D6336C'] }, piso: { a: '#FFE3EC', b: '#FF9EC1', tipo: 'cuadros' },
      inicio: [360, 800], salida: 360, vel: 150, alcance: 330,
      muebles: [['pastel', 610, 200], ['mesaRedonda', 110, 250], ['mesaRedonda', 110, 640], ['mesaRedonda', 610, 640]],
      tareas: [], ronda: [[360, 200], [500, 330], [640, 420], [480, 560], [360, 700], [240, 560], [90, 440], [240, 330]],
    },
  ];

  // ───────────── geometría ─────────────
  const baseDe = ([tipo, x, y]) => { const [w, h] = MUEBLES[tipo].base; return { x: x - w / 2, y: y - h, w, h }; };
  const dentroDe = (r, x, y, m = 0) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
  const girar = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  // Distancia desde (x, y) hacia el ángulo a hasta chocar con un mueble o la pared (máximo: alcance).
  function rayo(x, y, a, alcance, bases) {
    const dx = Math.cos(a), dy = Math.sin(a);
    let t = alcance;
    if (dx > 0) t = Math.min(t, (ANCHO - x) / dx); else if (dx < 0) t = Math.min(t, -x / dx);
    if (dy > 0) t = Math.min(t, (ALTO - y) / dy); else if (dy < 0) t = Math.min(t, -y / dy);
    for (const r of bases) {
      let t0 = 0, t1 = t, pega = true;
      for (const [o, d, a0, a1] of [[x, dx, r.x, r.x + r.w], [y, dy, r.y, r.y + r.h]]) {
        if (Math.abs(d) < 1e-9) { if (o < a0 || o > a1) { pega = false; break; } continue; }
        let u = (a0 - o) / d, v = (a1 - o) / d;
        if (u > v) [u, v] = [v, u];
        t0 = Math.max(t0, u); t1 = Math.min(t1, v);
        if (t0 > t1) { pega = false; break; }
      }
      if (pega && t0 < t) t = Math.max(0, t0);
    }
    return Math.max(0, t);
  }
  const MEDIO = 0.52; // media abertura de la vista (unos 30°)
  function cono(v, bases, rayos = 34) {
    const puntos = [];
    for (let i = 0; i <= rayos; i++) { const a = v.ang - MEDIO + (2 * MEDIO * i) / rayos, d = rayo(v.x, v.y, a, v.alcance, bases); puntos.push([v.x + Math.cos(a) * d, v.y + Math.sin(a) * d]); }
    return puntos;
  }
  // ¿Valeria ve este punto? De muy cerca lo nota aunque esté de espaldas.
  function ve(v, x, y, bases) {
    const dx = x - v.x, dy = y - v.y, d = Math.hypot(dx, dy);
    if (d > v.alcance) return false;
    if (d > 58 && Math.abs(girar(Math.atan2(dy, dx) - v.ang)) > MEDIO) return false;
    return rayo(v.x, v.y, Math.atan2(dy, dx), d, bases) >= d - 1;
  }
  // Qué tan rápido se le hace conocida (por segundo): de cerca, mucho más.
  const sospecha = (d, alcance) => 24 + 46 * Math.max(0, 1 - d / alcance);

  // Saca un círculo de los muebles y de las paredes. Devuelve { x, y, choca: índice del mueble o -1, nx, ny }
  function acomodar(x, y, r, bases) {
    let choca = -1, nx = 0, ny = 0;
    for (let v = 0; v < 2; v++) {
      bases.forEach((b, i) => {
        const cx = Math.max(b.x, Math.min(x, b.x + b.w)), cy = Math.max(b.y, Math.min(y, b.y + b.h));
        let dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d >= r) return;
        if (d < 1e-6) { // quedó adentro: sale por el lado más corto
          const lados = [[x - b.x, -1, 0], [b.x + b.w - x, 1, 0], [y - b.y, 0, -1], [b.y + b.h - y, 0, 1]].sort((p, q) => p[0] - q[0])[0];
          x += lados[1] * (lados[0] + r); y += lados[2] * (lados[0] + r); nx = lados[1]; ny = lados[2];
        } else { dx /= d; dy /= d; x += dx * (r - d); y += dy * (r - d); nx = dx; ny = dy; }
        choca = i;
      });
      x = Math.max(r, Math.min(ANCHO - r, x)); y = Math.max(34, Math.min(ALTO - 8, y));
    }
    return { x, y, choca, nx, ny };
  }

  // ───────────── caminos (cuadrícula) ─────────────
  const COLS = Math.floor(ANCHO / CELDA), FILAS = Math.floor(ALTO / CELDA);
  function crearMapa(bases, margen = RADIO + 4) {
    const libre = new Uint8Array(COLS * FILAS);
    for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) { const x = (c + 0.5) * CELDA, y = (f + 0.5) * CELDA; libre[f * COLS + c] = x > margen && x < ANCHO - margen && y > 34 && !bases.some((b) => dentroDe(b, x, y, margen)) ? 1 : 0; }
    return libre;
  }
  function celdaLibre(mapa, x, y) {
    const c0 = Math.max(0, Math.min(COLS - 1, Math.floor(x / CELDA))), f0 = Math.max(0, Math.min(FILAS - 1, Math.floor(y / CELDA)));
    let mejor = -1, dist = 1e9;
    for (let f = Math.max(0, f0 - 4); f <= Math.min(FILAS - 1, f0 + 4); f++) for (let c = Math.max(0, c0 - 4); c <= Math.min(COLS - 1, c0 + 4); c++) if (mapa[f * COLS + c]) { const d = Math.hypot((c + 0.5) * CELDA - x, (f + 0.5) * CELDA - y); if (d < dist) { dist = d; mejor = f * COLS + c; } }
    return mejor;
  }
  // Camino más corto como lista de puntos (vacía si no hay). costo(x, y) opcional: qué tan malo es pasar por ahí.
  function camino(mapa, x0, y0, x1, y1, costo) {
    const ini = celdaLibre(mapa, x0, y0), fin = celdaLibre(mapa, x1, y1);
    if (ini < 0 || fin < 0) return [];
    const g = new Float32Array(COLS * FILAS).fill(1e9), de = new Int32Array(COLS * FILAS).fill(-1), cerrado = new Uint8Array(COLS * FILAS);
    const cola = [ini]; g[ini] = 0;
    const fx = fin % COLS, fy = (fin / COLS) | 0;
    const h = (i) => Math.hypot((i % COLS) - fx, ((i / COLS) | 0) - fy);
    while (cola.length) {
      let k = 0; for (let i = 1; i < cola.length; i++) if (g[cola[i]] + h(cola[i]) < g[cola[k]] + h(cola[k])) k = i;
      const n = cola.splice(k, 1)[0];
      if (n === fin) break;
      if (cerrado[n]) continue;
      cerrado[n] = 1;
      const c = n % COLS, f = (n / COLS) | 0;
      for (let df = -1; df <= 1; df++) for (let dc = -1; dc <= 1; dc++) {
        if (!df && !dc) continue;
        const c2 = c + dc, f2 = f + df;
        if (c2 < 0 || f2 < 0 || c2 >= COLS || f2 >= FILAS) continue;
        const m = f2 * COLS + c2;
        if (!mapa[m] || (df && dc && (!mapa[f * COLS + c2] || !mapa[f2 * COLS + c]))) continue;
        const paso = g[n] + (df && dc ? 1.414 : 1) + (costo ? costo((c2 + 0.5) * CELDA, (f2 + 0.5) * CELDA) : 0);
        if (paso < g[m]) { g[m] = paso; de[m] = n; cola.push(m); }
      }
    }
    if (fin !== ini && de[fin] < 0) return [];
    const puntos = [];
    for (let n = fin; n !== -1 && n !== ini; n = de[n]) puntos.unshift([((n % COLS) + 0.5) * CELDA, (((n / COLS) | 0) + 0.5) * CELDA]);
    return puntos.length ? puntos : [[x1, y1]];
  }

  // Estrellas de un nivel: terminarlo, que Valeria nunca pasara de la mitad, y hacerlo antes de la meta de tiempo.
  const retos = (nivel, { maximo, tiempo }) => (nivel.final ? [true, true, true] : [true, maximo < 50, tiempo <= nivel.meta]);

  const api = { ANCHO, ALTO, RADIO, MEDIO, MUEBLES, NIVELES, baseDe, dentroDe, girar, rayo, cono, ve, sospecha, acomodar, crearMapa, celdaLibre, camino, retos };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.LogicaEscondite = api;
})(globalThis);
