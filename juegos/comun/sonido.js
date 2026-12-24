// sonido.js — efectos y música hechos en el navegador (sin archivos). La salsa se arma nota por nota y se pinta de una vez
// en un búfer, así el juego de baile sabe exactamente en qué momento va la canción.
(function (global) {
  'use strict';
  const Contexto = global.AudioContext || global.webkitAudioContext;
  const Offline = global.OfflineAudioContext || global.webkitOfflineAudioContext;
  const HZ = 32000;
  const nota = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  // ───────────── la música como lista de notas (lógica pura: se prueba en Node) ─────────────
  // Acordes por grado: raíz midi (octava del bajo) y notas del piano.
  const ACORDES = {
    Am: [45, [57, 60, 64]], Dm: [38, [57, 62, 65]], E7: [40, [56, 59, 62, 64]], F: [41, [57, 60, 65]], G: [43, [55, 59, 62]], C: [36, [55, 60, 64]],
    D7: [38, [57, 60, 62, 66]], Em: [40, [55, 59, 64]], Gm: [43, [55, 58, 62]], A7: [45, [55, 57, 61, 64]], Bb: [46, [58, 62, 65]], G7: [43, [55, 59, 62, 65]],
  };
  // Dos compases de 8 corcheas cada uno.
  const RITMOS = {
    clave: 'x..x..x...x.x...', // son 3-2
    maraca: 'xxxxxxxxxxxxxxxx',
    conga: 's..ho.oos..ho.oo', // s = seco, h = apagado, o = abierto
    campana: 'x.xxx.xxx.xxx.xx',
    montuno: 'x.xx.x.xx.x.x.xx',
    metales: 'x..x....x..x.xx.',
  };
  /** { bpm, partes: [{ acordes: ['Am', …] (uno por compás), capas: 'clave conga …', melodia?: [[corchea, midi, dura]…] }], entrada: compases de conteo } */
  function componer({ bpm, partes, entrada = 0 }) {
    const c8 = 30 / bpm; // una corchea
    const notas = [];
    const poner = (q, corchea, f, d, v) => notas.push({ q, t: corchea * c8, f, d, v });
    let compas = 0;
    for (let i = 0; i < entrada; i++, compas++) for (const k of [0, 2, 4, 6]) poner('clave', compas * 8 + k, 0, 0.1, k === 0 ? 1 : 0.7);
    for (const parte of partes) {
      const hay = new Set(parte.capas.split(' '));
      const inicio = compas;
      parte.acordes.forEach((nombre, i) => {
        const [raiz, voces] = ACORDES[nombre];
        const sig = ACORDES[parte.acordes[(i + 1) % parte.acordes.length]][0];
        const b = compas * 8, m = (i % 2) * 8;
        for (let k = 0; k < 8; k++) {
          const p = m + k;
          if (hay.has('clave') && RITMOS.clave[p] === 'x') poner('clave', b + k, 0, 0.1, 0.8);
          if (hay.has('maraca')) poner('maraca', b + k, 0, 0.05, k % 2 ? 0.5 : 0.9);
          if (hay.has('campana') && RITMOS.campana[p] === 'x') poner('campana', b + k, 0, 0.12, k % 4 === 0 ? 1 : 0.6);
          if (hay.has('conga') && RITMOS.conga[p] !== '.') poner({ s: 'seco', h: 'apagado', o: 'abierto' }[RITMOS.conga[p]], b + k, 0, 0.2, 0.9);
          if (hay.has('piano') && RITMOS.montuno[p] === 'x') { const v = voces[[0, 2, 1, 2, 1, 2, 0, 1][k] % voces.length]; poner('piano', b + k, nota(v), 0.24, 0.8); poner('piano', b + k, nota(v + 12), 0.24, 0.7); if (k === 0) poner('piano', b + k, nota(voces[1] + 12), 0.24, 0.5); }
          if (hay.has('metales') && RITMOS.metales[p] === 'x') voces.slice(0, 3).forEach((v) => poner('metal', b + k, nota(v + 12), 0.18, 0.55));
        }
        if (hay.has('bajo')) { if (i === 0) poner('bajo', b, nota(raiz), c8 * 3, 1); poner('bajo', b + 3, nota(raiz + 7), c8 * 2.6, 0.9); poner('bajo', b + 6, nota(sig), c8 * 4.6, 1); }
        compas++;
      });
      for (const [k, midi, d] of parte.melodia || []) poner('trompeta', inicio * 8 + k, nota(midi), d * c8 * 0.92, 0.8);
    }
    return { notas, compases: compas, dura: compas * 8 * c8, corchea: c8, compas: 8 * c8 };
  }

  // ───────────── instrumentos ─────────────
  let ruidoGuardado = null;
  function ruido(ctx) {
    if (ruidoGuardado && ruidoGuardado.sampleRate === ctx.sampleRate) return ruidoGuardado;
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return (ruidoGuardado = b);
  }
  function osc(ctx, salida, { tipo = 'sine', f, f2, t, d, v, ataque = 0.004, corte, q = 1, filtro = 'lowpass', desafina = 0 }) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.detune.value = desafina;
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    let fin = g;
    if (corte) { const fl = ctx.createBiquadFilter(); fl.type = filtro; fl.frequency.value = corte; fl.Q.value = q; g.connect(fl); fin = fl; }
    o.connect(g); fin.connect(salida); o.start(t); o.stop(t + d + 0.02);
  }
  function soplo(ctx, salida, { t, d, v, corte = 4000, filtro = 'highpass', q = 1, corte2 }) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    s.buffer = ruido(ctx); s.loop = true; fl.type = filtro; fl.frequency.setValueAtTime(corte, t); fl.Q.value = q;
    if (corte2) fl.frequency.exponentialRampToValueAtTime(corte2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(salida); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
  }
  const TOCAR = {
    clave: (c, s, n, t) => osc(c, s, { f: 2350, t, d: 0.07, v: 0.22 * n.v }),
    maraca: (c, s, n, t) => soplo(c, s, { t, d: 0.045, v: 0.07 * n.v, corte: 6500 }),
    campana: (c, s, n, t) => { osc(c, s, { tipo: 'square', f: 562, t, d: 0.14, v: 0.05 * n.v, corte: 2200, filtro: 'bandpass', q: 1.4 }); osc(c, s, { tipo: 'square', f: 845, t, d: 0.14, v: 0.05 * n.v, corte: 2200, filtro: 'bandpass', q: 1.4 }); },
    abierto: (c, s, n, t) => osc(c, s, { f: 236, f2: 190, t, d: 0.24, v: 0.34 * n.v }),
    apagado: (c, s, n, t) => osc(c, s, { f: 176, f2: 150, t, d: 0.08, v: 0.22 * n.v }),
    seco: (c, s, n, t) => { soplo(c, s, { t, d: 0.05, v: 0.14 * n.v, corte: 1900, filtro: 'bandpass' }); osc(c, s, { f: 320, f2: 240, t, d: 0.05, v: 0.16 * n.v }); },
    bajo: (c, s, n, t) => { osc(c, s, { tipo: 'triangle', f: n.f, t, d: n.d, v: 0.42 * n.v, ataque: 0.01, corte: 700 }); osc(c, s, { f: n.f, t, d: n.d, v: 0.2 * n.v, ataque: 0.01 }); },
    piano: (c, s, n, t) => { osc(c, s, { tipo: 'triangle', f: n.f, t, d: n.d, v: 0.13 * n.v, ataque: 0.003 }); osc(c, s, { tipo: 'sawtooth', f: n.f, t, d: n.d * 0.6, v: 0.035 * n.v, ataque: 0.003, corte: 3200 }); },
    metal: (c, s, n, t) => osc(c, s, { tipo: 'sawtooth', f: n.f, t, d: n.d, v: 0.055 * n.v, ataque: 0.018, corte: 2600 }),
    trompeta: (c, s, n, t) => { osc(c, s, { tipo: 'sawtooth', f: n.f, t, d: Math.max(0.12, n.d), v: 0.1 * n.v, ataque: 0.025, corte: 2100, q: 2 }); osc(c, s, { tipo: 'square', f: n.f, t, d: Math.max(0.12, n.d), v: 0.03 * n.v, ataque: 0.03, corte: 1500, desafina: 6 }); },
  };

  // Pinta una composición en un búfer. cola: segundos extra (0 = se repite sin hueco: lo que sobra al final suena al principio).
  // Se pinta por tramos de 2 segundos y luego se suman: con todas las notas juntas el navegador tardaba más de 10 segundos.
  const TRAMO = 2;
  async function pintar(comp, cola = 1.2) {
    if (!Offline) return null;
    const total = Math.ceil((comp.dura + cola) * HZ), mezcla = new Float32Array(total), tramos = [];
    for (const n of comp.notas) { const i = Math.floor(n.t / TRAMO); (tramos[i] = tramos[i] || []).push(n); }
    const unTramo = async (notas, i) => {
      const ini = i * TRAMO, dura = Math.max(...notas.map((n) => n.t - ini + Math.max(0.3, n.d) + 0.06));
      const off = new Offline(1, Math.ceil(dura * HZ), HZ);
      for (const n of notas) TOCAR[n.q](off, off.destination, n, n.t - ini);
      const d = (await off.startRendering()).getChannelData(0), desde = Math.round(ini * HZ);
      for (let k = 0; k < d.length; k++) { const q = desde + k; if (q < total) mezcla[q] += d[k]; else if (!cola) mezcla[q - total] += d[k]; else break; }
    };
    const cola4 = tramos.map((t, i) => [t, i]).filter(([t]) => t);
    await Promise.all([0, 1, 2, 3].map(async () => { while (cola4.length) await unTramo(...cola4.shift()); })); // de a cuatro
    const off = new Offline(1, total, HZ), fuente = off.createBufferSource(), junta = off.createBuffer(1, total, HZ);
    junta.copyToChannel(mezcla, 0); fuente.buffer = junta;
    const g = off.createGain(); g.gain.value = 0.85;
    const comprime = off.createDynamicsCompressor(); comprime.threshold.value = -16; comprime.ratio.value = 4;
    fuente.connect(g); g.connect(comprime); comprime.connect(off.destination); fuente.start();
    return off.startRendering();
  }

  // ───────────── lo que usan los juegos ─────────────
  let ctx = null, maestro = null, canal = null, encendido = true, fondo = null;
  const pintadas = new Map();
  function despertar() { // hay que llamarla desde un toque: los navegadores no dejan sonar antes
    if (!Contexto) return null;
    if (!ctx) {
      ctx = new Contexto();
      maestro = ctx.createGain(); maestro.gain.value = encendido ? 1 : 0; maestro.connect(ctx.destination);
      canal = ctx.createGain(); canal.gain.value = 0.55; canal.connect(maestro);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }
  const ya = () => ctx.currentTime + 0.005;
  const EFECTOS = {
    clic: () => osc(ctx, maestro, { f: 620, f2: 880, t: ya(), d: 0.07, v: 0.18 }),
    toma: (n = 0) => { const f = nota(72 + [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, n)]); osc(ctx, maestro, { tipo: 'triangle', f, t: ya(), d: 0.12, v: 0.22 }); osc(ctx, maestro, { f: f * 1.5, t: ya() + 0.05, d: 0.12, v: 0.14 }); },
    premio: () => [0, 4, 7, 12].forEach((s, i) => osc(ctx, maestro, { tipo: 'triangle', f: nota(72 + s), t: ya() + i * 0.06, d: 0.18, v: 0.2 })),
    pio: () => [0, 0.09].forEach((r) => osc(ctx, maestro, { f: 2300, f2: 3400, t: ya() + r, d: 0.07, v: 0.12 })),
    aviso: () => osc(ctx, maestro, { tipo: 'square', f: 440, f2: 660, t: ya(), d: 0.12, v: 0.06, corte: 2000 }),
    lanza: () => soplo(ctx, maestro, { t: ya(), d: 0.25, v: 0.2, corte: 500, corte2: 2400, filtro: 'bandpass' }),
    splash: () => { soplo(ctx, maestro, { t: ya(), d: 0.35, v: 0.5, corte: 1800, corte2: 250, filtro: 'lowpass' }); osc(ctx, maestro, { f: 240, f2: 70, t: ya(), d: 0.25, v: 0.3 }); },
    clonk: () => { osc(ctx, maestro, { tipo: 'square', f: 420, f2: 380, t: ya(), d: 0.22, v: 0.1, corte: 1600, filtro: 'bandpass', q: 3 }); osc(ctx, maestro, { f: 1130, t: ya(), d: 0.3, v: 0.12 }); osc(ctx, maestro, { f: 110, f2: 70, t: ya(), d: 0.12, v: 0.4 }); },
    paso: () => osc(ctx, maestro, { f: 180, f2: 90, t: ya(), d: 0.05, v: 0.16 }),
    alerta: () => { osc(ctx, maestro, { tipo: 'sawtooth', f: 330, t: ya(), d: 0.14, v: 0.09, corte: 1800 }); osc(ctx, maestro, { tipo: 'sawtooth', f: 466, t: ya() + 0.12, d: 0.3, v: 0.1, corte: 1800 }); },
    pop: () => { soplo(ctx, maestro, { t: ya(), d: 0.08, v: 0.6, corte: 900, filtro: 'highpass' }); osc(ctx, maestro, { f: 500, f2: 120, t: ya(), d: 0.08, v: 0.3 }); },
    gana: () => [[0, 0], [4, 0.12], [7, 0.24], [12, 0.36], [7, 0.5], [12, 0.62]].forEach(([s, r]) => { osc(ctx, maestro, { tipo: 'sawtooth', f: nota(67 + s), t: ya() + r, d: 0.24, v: 0.09, corte: 2600 }); osc(ctx, maestro, { tipo: 'triangle', f: nota(55 + s), t: ya() + r, d: 0.24, v: 0.16 }); }),
    pierde: () => [[0, 0], [-1, 0.2], [-2, 0.4], [-7, 0.62]].forEach(([s, r]) => osc(ctx, maestro, { tipo: 'sawtooth', f: nota(60 + s), t: ya() + r, d: 0.32, v: 0.1, corte: 1300 })),
  };
  function efecto(nombre, ...datos) { if (ctx && encendido && ctx.state === 'running') EFECTOS[nombre](...datos); }

  async function preparar(id, def, cola) { // la música se arma una vez por visita
    if (!pintadas.has(id)) { const comp = componer(def); pintadas.set(id, pintar(comp, cola).then((bufer) => ({ comp, bufer })).catch(() => ({ comp, bufer: null }))); }
    return pintadas.get(id);
  }
  function parar() { if (fondo) { try { fondo.stop(); } catch { /* ya había parado */ } fondo = null; } }
  // Toca un búfer; devuelve el momento (en el reloj del audio) en que empieza.
  function tocar(bufer, { repetir = false, desde = 0, en = 0.1, volumen = 0.55 } = {}) {
    parar();
    if (!ctx || !bufer) return null;
    canal.gain.value = volumen;
    fondo = ctx.createBufferSource(); fondo.buffer = bufer; fondo.loop = repetir; fondo.connect(canal);
    const t0 = ctx.currentTime + en; fondo.start(t0, desde);
    return t0;
  }

  // Un ciclo corto de fondo para los juegos que no son de baile.
  const FONDOS = {
    fideo: { bpm: 132, partes: [{ acordes: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'], capas: 'maraca conga bajo piano', melodia: [[0, 76, 2], [3, 79, 2], [6, 76, 2], [10, 72, 2], [12, 74, 2], [14, 76, 2], [18, 77, 2], [21, 76, 2], [24, 74, 4], [32, 76, 2], [35, 79, 2], [38, 81, 2], [42, 79, 2], [44, 76, 2], [48, 77, 2], [51, 76, 2], [54, 74, 2], [58, 71, 2], [60, 72, 4]] }] },
    sigilo: { bpm: 104, partes: [{ acordes: ['Am', 'Am', 'Dm', 'E7', 'Am', 'Am', 'F', 'E7'], capas: 'maraca clave bajo', melodia: [[2, 69, 1], [3, 71, 1], [4, 72, 2], [10, 69, 1], [11, 71, 1], [12, 72, 1], [13, 76, 3], [18, 74, 1], [19, 72, 1], [20, 69, 3], [26, 68, 1], [27, 71, 1], [28, 76, 3], [34, 69, 1], [35, 71, 1], [36, 72, 2], [42, 76, 1], [43, 75, 1], [44, 76, 3], [50, 77, 2], [52, 76, 2], [56, 74, 2], [58, 71, 2], [60, 68, 3]] }] },
  };
  async function fondoMusical(id) { const { bufer } = await preparar(`fondo-${id}`, FONDOS[id], 0); if (ctx && bufer) tocar(bufer, { repetir: true, volumen: 0.3 }); }

  const api = {
    componer, ACORDES, RITMOS, pintar, FONDOS, despertar, efecto, preparar, tocar, parar, fondoMusical,
    encender(si) { encendido = si; if (maestro) maestro.gain.value = si ? 1 : 0; },
    get encendido() { return encendido; },
    get reloj() { return ctx && ctx.state === 'running' ? ctx.currentTime : null; },
    get atraso() { return ctx ? ctx.outputLatency || ctx.baseLatency || 0 : 0; },
    suspender() { if (ctx) ctx.suspend().catch(() => {}); },
    seguir() { if (ctx) ctx.resume().catch(() => {}); },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Sonido = api;
})(globalThis);
