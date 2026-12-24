// juego.js — "¡Que no te reconozca!": Camila hace lo suyo sin que Valeria la vea. En la boda la regla se voltea.
(function () {
  'use strict';
  const { $, leer, guardar, mostrar } = Juegos;
  const M = Motor, L = LogicaEscondite;
  const { acotar, rotulo, TINTA } = M;
  const anuncios = Juegos.crearAnuncios('escondite');
  const escena = new M.Escenario($('lienzo'), { altoMin: 1280 });
  const fx = new M.Efectos();
  const S = 0.165, VEL = 205, ARRIBA = 96;
  const muneco = new Map();
  let obj = {}, mue = {}, fideo, mateo, daniela;
  let E = null, modo = 'inicio', reloj = 0, cargando = false, sala = null;
  let palanca = null, mandoFijo = null;
  const teclas = M.crearTeclas();
  const zoom = () => Math.max(1, escena.k * 1.05);
  const pedirMuneco = (id, s = S) => { if (!muneco.has(id)) muneco.set(id, M.Muneco.crear(id, s * zoom())); return muneco.get(id); };

  // ───────────── dónde va cada cosa: franja, pared, piso (870) y la tira de abajo ─────────────
  let pared = 210, abajo = 104, pisoY = 306;
  function disponer() {
    const sobra = escena.alto - ARRIBA - L.ALTO;
    abajo = acotar(104 + (sobra - 314) * 0.42, 104, 210); pared = sobra - abajo; pisoY = ARRIBA + pared;
    const b = $('boton-fideo');
    b.style.bottom = `${(escena.oy + (escena.k * abajo) / 2) / (escena.dpr || 1)}px`;
    b.style.right = `${(escena.ox + escena.k * 16) / (escena.dpr || 1)}px`;
    sala = null;
  }
  escena.alCambiar = disponer;
  window.addEventListener('resize', () => setTimeout(disponer, 0));

  // ───────────── empezar un nivel ─────────────
  async function empezar(nivel) {
    if (cargando) return;
    cargando = true;
    Sonido.despertar();
    await anuncios.antesDeJugar();
    $('cargando').textContent = 'Valeria viene en camino…'; $('cargando').hidden = false;
    const [camila, camila2, vale] = await Promise.all([pedirMuneco(nivel.camila), nivel.camila2 ? pedirMuneco(nivel.camila2) : null, pedirMuneco(nivel.vale)]);
    if (nivel.final) [mateo, daniela] = await Promise.all([pedirMuneco('mateo-boda'), pedirMuneco('daniela-boda')]);
    $('cargando').hidden = true;
    cargando = false;
    fx.lista = [];
    const bases = nivel.muebles.map(L.baseDe), [vx, vy] = nivel.ronda[0];
    E = {
      n: nivel, bases, mapa: L.crearMapa(bases), camila, camila2, vale, t: 0, intro: 3.4, barra: 0, maximo: 0, sinVer: 9, visto: false, ultimo: null, fideos: nivel.final ? 0 : 2, revivio: false,
      cam: { x: nivel.inicio[0], y: nivel.inicio[1], mira: 1, anda: 0, dentro: -1, suelta: false, tDentro: 0, enfria: 0, dirEntrada: 0, delatada: false },
      v: { x: vx, y: vy, ang: Math.PI / 2, meta: Math.PI / 2, estado: 'pausa', t: 1.4, ruta: [], punto: 0, alcance: nivel.alcance, anda: 0, dice: '', tDice: 0, viendo: 0, tiro: 0 },
      tareas: nivel.tareas.map((t) => ({ ...t, hechos: new Set(), prog: 0 })), itar: 0, globos: (nivel.globos || []).map(([x, y]) => ({ x, y, vivo: true })),
      fid: { x: nivel.inicio[0] - 60, y: nivel.inicio[1] - 150, sx: 1 }, tiros: [], manchas: [], vestida: false, meta25: 0, cierre: 0,
    };
    disponer();
    palanca = null; teclas.limpiar();
    $('boton-fideo').hidden = Boolean(nivel.final);
    pintarFideo();
    modo = 'juego'; mostrar(null);
    Sonido.fondoMusical(nivel.final ? 'fideo' : 'sigilo');
  }
  const pintarFideo = () => { const b = $('boton-fideo'); b.querySelector('b').textContent = `×${E.fideos}`; b.disabled = E.fideos <= 0; b.setAttribute('aria-label', `Fideo distrae a Valeria. Te quedan ${E.fideos}`); };

  // ───────────── reglas ─────────────
  function mando() {
    if (mandoFijo) return mandoFijo;
    let x = teclas.x, y = teclas.y;
    if (palanca) { x = palanca.x; y = palanca.y; }
    const d = Math.hypot(x, y);
    return d > 1 ? { x: x / d, y: y / d } : { x, y };
  }
  const tarea = () => E.tareas[E.itar] || null;
  const decir = (texto, t = 1.6) => { E.v.dice = texto; E.v.tDice = t; };
  const listo = () => !E.n.final && !tarea();

  function entrar(i, m) {
    const c = E.cam, [tipo, x, y] = E.n.muebles[i];
    c.dentro = i; c.suelta = false; c.tDentro = 0; c.dirEntrada = Math.atan2(m.y, m.x); c.delatada = E.sinVer < 0.35;
    c.x = x; c.y = y - L.MUEBLES[tipo].base[1] / 2;
    Sonido.efecto('pop');
    fx.chispas(x, pisoY + y - 60, '#fff', 6, 160);
  }
  function salir(m) {
    const c = E.cam, b = E.bases[c.dentro], d = Math.hypot(m.x, m.y), dx = m.x / d, dy = m.y / d;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = L.RADIO + 2;
    const tx = dx ? (b.w / 2 + r) / Math.abs(dx) : 1e9, ty = dy ? (b.h / 2 + r) / Math.abs(dy) : 1e9, k = Math.min(tx, ty);
    const p = L.acomodar(cx + dx * k, cy + dy * k, L.RADIO, E.bases);
    c.x = p.x; c.y = p.y; c.dentro = -1; c.enfria = 0.45; c.delatada = false;
  }
  function avanzarCamila(dt) {
    const c = E.cam, m = mando(), f = Math.hypot(m.x, m.y);
    c.enfria -= dt;
    if (c.dentro >= 0) {
      c.tDentro += dt; c.anda = 0;
      if (f < 0.3 || Math.abs(L.girar(Math.atan2(m.y, m.x) - c.dirEntrada)) > 0.9) c.suelta = true;
      const tapada = tarea() && tarea().tapa && E.n.muebles[c.dentro][0] === 'probador';
      if (f > 0.35 && !tapada && ((c.suelta && c.tDentro > 0.15) || c.tDentro > 0.7)) salir(m);
      return;
    }
    c.anda = f > 0.08 ? c.anda + dt * (4 + f * 7) : 0;
    if (f <= 0.08) return;
    if (Math.abs(m.x) > 0.2) c.mira = m.x > 0 ? 1 : -1;
    const p = L.acomodar(c.x + m.x * VEL * dt, c.y + m.y * VEL * dt, L.RADIO, E.bases);
    c.x = p.x; c.y = p.y;
    if (p.choca >= 0 && !E.n.final && c.enfria <= 0 && f > 0.35 && L.MUEBLES[E.n.muebles[p.choca][0]].esconde && (m.x * p.nx + m.y * p.ny) / f < -0.5) entrar(p.choca, m);
  }
  function avanzarTareas(dt) {
    const c = E.cam, t = tarea();
    for (const g of E.globos) if (g.vivo && c.dentro < 0 && Math.hypot(g.x - c.x, g.y - c.y) < 34) {
      g.vivo = false; Sonido.efecto('pop'); fx.letrero('¡POP!', g.x, pisoY + g.y - 70, 60, '#FF8FAB', 0.8); fx.gotas(g.x, pisoY + g.y - 40, 8, '#FF8FAB'); fx.sacudir(5);
      if (E.v.estado !== 'sospecha' && E.v.estado !== 'distraida') { ir('ruido', g.x, g.y); decir('¿Qué fue eso?'); }
    }
    if (t && t.tipo === 'junta' && c.dentro < 0) t.puntos.forEach(([x, y], i) => {
      if (t.hechos.has(i) || Math.hypot(x - c.x, y - c.y) > 46) return;
      t.hechos.add(i); Sonido.efecto('toma', t.hechos.size); fx.chispas(x, pisoY + y - 24, '#FFCE2E', 12);
      fx.letrero(t.puntos.length > 1 ? `${t.hechos.size} de ${t.puntos.length}` : '¡Lo tengo!', x, pisoY + y - 90, 44, '#FFCE2E', 0.9);
      if (t.hechos.size === t.puntos.length) pasarTarea();
    });
    if (t && t.tipo === 'espera') {
      const ahi = t.tapa ? c.dentro >= 0 && E.n.muebles[c.dentro][0] === 'probador' : c.dentro < 0 && Math.hypot(t.en[0] - c.x, t.en[1] - c.y) < 48;
      t.prog = ahi ? t.prog + dt / t.tiempo : Math.max(0, t.prog - dt * 0.5);
      if (t.prog >= 1) { if (t.cambia) E.vestida = true; Sonido.efecto('premio'); fx.corazones(c.x, pisoY + c.y - 120, 7); fx.letrero(t.cambia ? '¡Me queda!' : '¡Qué linda!', acotar(c.x, 150, 570), pisoY + c.y - 190, 50, '#FF8FAB', 1.1); pasarTarea(); }
    }
    if (listo() && c.dentro < 0 && c.y < 62 && Math.abs(c.x - E.n.salida) < 58) terminar(true);
  }
  function pasarTarea() { E.itar++; if (listo()) { Sonido.efecto('premio'); fx.letrero('¡A la salida!', 360, pisoY + 90, 58, '#63E6BE', 1.4); } }

  // Valeria camina por una ruta de puntos; al llegar devuelve true.
  function ir(estado, x, y) { const v = E.v; v.estado = estado; v.ruta = L.camino(E.mapa, v.x, v.y, x, y); }
  function caminar(vel, dt) {
    const v = E.v;
    let queda = vel * dt;
    while (queda > 0 && v.ruta.length) {
      const [x, y] = v.ruta[0], d = Math.hypot(x - v.x, y - v.y);
      if (d <= queda) { v.x = x; v.y = y; queda -= d; v.ruta.shift(); } else { v.x += ((x - v.x) / d) * queda; v.y += ((y - v.y) / d) * queda; queda = 0; }
    }
    v.anda += dt * vel * 0.075;
    const sig = v.ruta[Math.min(1, v.ruta.length - 1)];
    if (sig) v.meta = Math.atan2(sig[1] - v.y, sig[0] - v.x);
    return !v.ruta.length;
  }
  const seguirRonda = () => { const v = E.v; v.punto = (v.punto + 1) % E.n.ronda.length; ir('ronda', ...E.n.ronda[v.punto]); };
  function volverARonda() { // al punto de su ronda que le quede más cerca
    const v = E.v; let mejor = 0, dist = 1e9;
    E.n.ronda.forEach(([x, y], i) => { const d = Math.hypot(x - v.x, y - v.y); if (d < dist && d > 40) { dist = d; mejor = i; } });
    v.punto = mejor; ir('ronda', ...E.n.ronda[mejor]);
  }
  function descubierta() {
    const c = E.cam, v = E.v;
    if (v.estado === 'distraida') return false;
    if (c.dentro >= 0) return c.delatada && Math.hypot(c.x - v.x, c.y - v.y) < 120; // te vio meterte: ahí no vale
    return L.ve(v, c.x, c.y, E.bases);
  }
  function avanzarValeria(dt) {
    const v = E.v, c = E.cam, d = Math.hypot(c.x - v.x, c.y - v.y);
    v.tDice -= dt; v.t -= dt;
    const antes = E.visto;
    E.visto = descubierta();
    if (E.visto) {
      E.sinVer = 0; E.ultimo = [c.x, c.y];
      v.meta = Math.atan2(c.y - v.y, c.x - v.x);
      if (v.estado !== 'sospecha') { v.estado = 'sospecha'; if (!antes) { Sonido.efecto('alerta'); decir(M.elegir(['¿Te conozco…?', '¿Tú no eres…?', 'Esa cara…']), 2); } }
      E.barra += L.sospecha(d, v.alcance) * (E.n.ojo || 1) * dt;
      E.maximo = Math.max(E.maximo, E.barra);
      if (E.barra > 28 && d > 76) { const p = L.acomodar(v.x + ((c.x - v.x) / d) * E.n.vel * 0.6 * dt, v.y + ((c.y - v.y) / d) * E.n.vel * 0.6 * dt, L.RADIO, E.bases); v.x = p.x; v.y = p.y; v.anda += dt * 6; }
      if (E.barra >= 100) { E.barra = 100; terminar(false); return; }
    } else {
      E.sinVer += dt;
      if (E.sinVer > 1) E.barra = Math.max(0, E.barra - 14 * dt);
      if (v.estado === 'sospecha') { if (E.sinVer > 0.35) ir('busca', ...E.ultimo); }
      else if (v.estado === 'busca' || v.estado === 'ruido') { if (caminar(E.n.vel * 1.15, dt)) { v.t = v.estado === 'busca' ? 2 : 1.4; v.base = v.ang; v.estado = 'mira'; } }
      else if (v.estado === 'mira') { v.meta = v.base + Math.sin((2 - v.t) * 2.6) * 1.1; if (v.t <= 0) { decir('Hmm… nadie.', 1.2); c.delatada = false; volverARonda(); } }
      else if (v.estado === 'distraida') { v.meta = Math.PI / 2; if (v.t <= 0) volverARonda(); }
      else if (v.estado === 'ronda') { if (caminar(E.n.vel, dt)) { v.estado = 'pausa'; v.t = 1.1; v.base = v.ang; } }
      else { if (v.base === undefined) v.base = v.ang; v.meta = v.base + Math.sin((1.1 - v.t) * 4.2) * 0.6; if (v.t <= 0) seguirRonda(); }
    }
    v.ang = L.girar(v.ang + acotar(L.girar(v.meta - v.ang), -3.4 * dt, 3.4 * dt));
  }

  // La boda: aquí se gana dejándose ver. La pintura ya no quita nada.
  const FRASES = ['', '¡Aquí estoy!', 'Sí, la de los lentes con cinta.', '¡Esta sí soy yo!'];
  function avanzarBoda(dt) {
    const v = E.v, c = E.cam, d = Math.hypot(c.x - v.x, c.y - v.y);
    v.tDice -= dt; v.t -= dt;
    E.visto = L.ve(v, c.x, c.y, E.bases);
    if (E.visto) { E.barra += 7 * dt; E.sinVer = 0; if (Math.random() < dt * 3) fx.corazones(c.x, pisoY + c.y - 150, 1); } else E.sinVer += dt;
    const quieta = E.visto && v.t <= 0;
    if (quieta) {
      if (!v.viendo) { decir(M.elegir(['¿¡TÚ!?', '¿No te vas a esconder?', '¡Tengo pintura!'])); Sonido.efecto('aviso'); v.tiro = 0.7; }
      v.viendo += dt; v.tiro -= dt; v.meta = Math.atan2(c.y - v.y, c.x - v.x);
      if (v.tiro <= 0) { v.tiro = 1.3; Sonido.efecto('lanza'); E.tiros.push({ x0: v.x, y0: v.y - 100, x1: c.x, y1: c.y - 60, t: 0 }); }
      if (v.viendo > 2.4) { v.viendo = 0; v.t = 1.4; volverARonda(); decir('¿¡Por qué no te escondes!?', 1.4); }
    } else {
      v.viendo = 0;
      if (v.estado !== 'ronda' || caminar(E.n.vel, dt)) seguirRonda();
    }
    v.ang = L.girar(v.ang + acotar(L.girar(v.meta - v.ang), -3.8 * dt, 3.8 * dt));
    for (const t of E.tiros) {
      t.t += dt / 0.55; t.x1 = c.x; t.y1 = c.y - 60;
      if (t.t < 1 || t.fin) continue;
      t.fin = true;
      Sonido.efecto('splash'); fx.gotas(t.x1, pisoY + t.y1, 12);
      E.barra += 6; if (E.manchas.length < 7) E.manchas.push([M.azar(-22, 22), M.azar(-92, -30), M.azar(7, 13), M.azar(6)]);
      fx.letrero(M.elegir(['¿Y qué?', '¡Me queda el azul!', '¡Otra más!']), acotar(c.x, 170, 550), pisoY + c.y - 210, 46, '#5BC8F5', 0.9);
    }
    E.tiros = E.tiros.filter((t) => !t.fin);
    const cuarto = Math.floor(E.barra / 25);
    if (cuarto > E.meta25 && cuarto < 4) { E.meta25 = cuarto; fx.letrero(FRASES[cuarto], 360, pisoY + 120, cuarto === 2 ? 40 : 54, '#FFCE2E', 1.5); Sonido.efecto('premio'); }
    if (E.barra >= 100) {
      E.barra = 100; E.cierre = 0.001; modo = 'cierre'; E.tiros = []; decir('…', 9);
      Sonido.efecto('gana'); fx.confeti(720, 90); $('boton-pausa').blur();
    }
  }
  function usarFideo() {
    if (modo !== 'juego' || !E || E.fideos <= 0 || E.v.estado === 'distraida' || E.intro > 0) return;
    E.fideos--; E.v.estado = 'distraida'; E.v.t = 4.5; E.v.ruta = []; E.cam.delatada = false;
    decir('¿Y ese pajarito…?', 3); Sonido.efecto('pio'); pintarFideo();
  }

  function avanzar(dt) {
    reloj += dt;
    fx.avanzar(dt);
    if (!E) return;
    if (modo === 'cierre') {
      E.cierre += dt;
      const c = E.cam; c.x += (360 - c.x) * Math.min(1, dt * 3); c.y += (520 - c.y) * Math.min(1, dt * 3);
      if (Math.random() < dt * 8) fx.corazones(M.azar(220, 500), pisoY + 420, 1);
      if (E.cierre > 1.6 && E.cierre - dt <= 1.6) fx.confeti(720, 90);
      if (E.cierre > 4.6) terminar(true);
      return;
    }
    if (modo !== 'juego') return;
    const m = mando();
    if (E.intro > 0) { E.intro -= dt; if (E.intro < 2.7 && Math.hypot(m.x, m.y) > 0.3) E.intro = 0; return; }
    E.t += dt;
    avanzarCamila(dt);
    if (E.n.final) avanzarBoda(dt); else { avanzarTareas(dt); if (modo === 'juego') avanzarValeria(dt); }
    const f = E.fid, v = E.v, dis = v.estado === 'distraida';
    const [tx, ty] = dis ? [v.x + Math.cos(reloj * 5) * 60, v.y - 215 + Math.sin(reloj * 9) * 16] : [E.cam.x - E.cam.mira * 54, E.cam.y - 168 + Math.sin(reloj * 4) * 8];
    const k = Math.min(1, dt * (dis ? 7 : 4));
    if (Math.abs(tx - f.x) > 8) f.sx = tx > f.x ? 1 : -1;
    f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
  }

  // ───────────── dibujo: la sala se pinta una sola vez ─────────────
  function pintarSala() {
    const { n } = E, k = Math.max(0.5, escena.k), c = document.createElement('canvas');
    c.width = Math.ceil(720 * k); c.height = Math.ceil((pared + L.ALTO) * k);
    const x = c.getContext('2d'); x.scale(k, k);
    const w = n.pared;
    x.fillStyle = w.fondo; x.fillRect(0, 0, 720, pared);
    x.fillStyle = w.raya; for (let i = 0; i < 9; i++) x.fillRect(20 + i * 80, 0, 40, pared);
    const p = n.piso, H = L.ALTO;
    x.save(); x.translate(0, pared);
    x.fillStyle = p.a; x.fillRect(0, 0, 720, H);
    x.fillStyle = p.b; x.strokeStyle = p.b; x.lineWidth = 4;
    if (p.tipo === 'cuadros') for (let f = 0; f * 72 < H; f++) for (let g = 0; g < 10; g++) { if ((f + g) % 2) x.fillRect(g * 72, f * 72, 72, 72); }
    else if (p.tipo === 'madera') for (let f = 0; f * 58 < H; f++) { x.fillRect(0, f * 58, 720, 4); for (let g = 0; g < 4; g++) x.fillRect(((f % 2) * 110 + g * 220) % 720, f * 58, 4, 58); }
    else { for (let f = 0; f * 90 < H; f++) x.fillRect(0, f * 90, 720, 4); for (let g = 0; g < 8; g++) x.fillRect(g * 90 + 45, 0, 4, H); }
    x.fillStyle = 'rgba(28,20,16,.1)'; x.fillRect(0, 0, 720, 26);
    x.restore();
    x.fillStyle = w.zoclo; x.fillRect(0, pared - 22, 720, 22); x.fillStyle = TINTA; x.fillRect(0, pared - 26, 720, 5); x.fillRect(0, pared - 3, 720, 6);
    // letrero y adorno, a los lados de la puerta
    const [txt, cl, fondo] = w.letrero, cy = pared - 92;
    if (n.final) {
      const y2 = pared - 84;
      M.cajaRedonda(x, 150, y2 - 34, 420, 68, 18, fondo, 6, 5); rotulo(x, txt, 360, y2 + 2, 42, cl, { ancho: 8 });
      for (const q of [76, 644]) { x.save(); x.translate(q, y2); M.corazon(x, 32); x.fillStyle = '#FF8FAB'; x.fill(); x.lineWidth = 6; x.strokeStyle = TINTA; x.stroke(); x.restore(); }
    } else {
      x.font = `28px ${M.LETRA}`; const largo = x.measureText(txt).width, tam = Math.min(28, (28 * 232) / largo);
      M.cajaRedonda(x, 14, cy - 28, 262, 56, 14, fondo, 5, 4); rotulo(x, txt, 145, cy + 2, tam, cl, { ancho: cl === '#fff' || cl === '#ffffff' ? 6 : 0 });
      M.cajaRedonda(x, 476, cy - 46, 214, 88, 10, '#A5D8FF', 6); x.fillStyle = '#fff';
      for (const [a, b, r] of [[528, cy + 8, 15], [548, cy, 19], [570, cy + 10, 13], [636, cy - 16, 11], [650, cy - 20, 13]]) { x.beginPath(); x.arc(a, b, r, 0, M.TAU); x.fill(); }
      x.fillStyle = TINTA; x.fillRect(581, cy - 44, 5, 84);
    }
    sala = c;
  }
  function globo(ctx, texto, x, y, tam = 27, color = '#fff') {
    ctx.save();
    ctx.font = `900 ${tam}px ${M.TEXTO}`;
    const w = ctx.measureText(texto).width + 34, h = tam + 26, cx = acotar(x, w / 2 + 8, 712 - w / 2);
    M.cajaRedonda(ctx, cx - w / 2, y - h, w, h, 18, color, 4.5);
    const px = acotar(x, cx - w / 2 + 26, cx + w / 2 - 26);
    ctx.beginPath(); ctx.moveTo(px - 11, y - 3); ctx.lineTo(px, y + 15); ctx.lineTo(px + 11, y - 3); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = TINTA; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = color; ctx.fillRect(px - 9, y - 9, 18, 8);
    ctx.restore();
    rotulo(ctx, texto, cx, y - h / 2 + 1, tam, TINTA, { ancho: 0, letra: M.TEXTO });
  }
  // Texto en varios renglones; devuelve cuántos usó.
  function parrafo(ctx, texto, x, y, ancho, tam, color, op = {}) {
    ctx.save(); ctx.font = `${op.letra === M.TEXTO ? '900 ' : ''}${tam}px ${op.letra || M.LETRA}`;
    const lineas = []; let l = '';
    for (const p of texto.split(' ')) { const q = l ? `${l} ${p}` : p; if (l && ctx.measureText(q).width > ancho) { lineas.push(l); l = p; } else l = q; }
    lineas.push(l); ctx.restore();
    lineas.forEach((t, i) => rotulo(ctx, t, x, y + i * tam * 1.25, tam, color, op));
    return lineas.length;
  }
  const sombra = (ctx, x, y, r) => { ctx.fillStyle = 'rgba(28,20,16,.2)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, M.TAU); ctx.fill(); };

  function dibujarVista(ctx) {
    const v = E.v;
    if (v.estado === 'distraida' || modo === 'cierre') return;
    const p = L.cono(v, E.bases), g = ctx.createRadialGradient(v.x, v.y, 10, v.x, v.y, v.alcance);
    const rojo = E.visto && !E.n.final;
    g.addColorStop(0, rojo ? 'rgba(255,75,110,.72)' : 'rgba(255,212,40,.8)'); g.addColorStop(1, rojo ? 'rgba(255,75,110,.34)' : 'rgba(255,212,40,.3)');
    ctx.beginPath(); ctx.moveTo(v.x, v.y); for (const [x, y] of p) ctx.lineTo(x, y); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = rojo ? '#E03131' : 'rgba(196,140,0,.75)'; ctx.stroke();
  }
  function dibujarCamila(ctx) {
    const c = E.cam, m = E.vestida ? E.camila2 : E.camila, dentro = c.dentro >= 0, paso = Math.sin(c.anda * 2.2);
    if (!dentro) sombra(ctx, c.x, c.y, 40);
    const cierre = modo === 'cierre', cerca = Math.hypot(E.v.x - c.x, E.v.y - c.y) < 210;
    const cara = cierre || E.n.final ? 'feliz' : modo === 'fin' && E.barra >= 100 ? 'susto' : E.visto ? 'susto' : dentro ? (cerca ? 'susto' : 'normal') : listo() ? 'feliz' : 'normal';
    const alza = cierre ? Math.abs(Math.sin(reloj * 7)) * 14 : 0;
    m.dibujar(ctx, c.x, c.y - Math.abs(paso) * 7 - alza, S * (dentro ? 0.94 : 1), { cara, giro: paso * 3.5, sx: c.mira, brazoR: cierre ? [150, 20] : [14 + paso * 24, 14], brazoL: cierre ? [-150, -20] : [-14 + paso * 24, -14] });
    for (const [x, y, r, g] of E.manchas) { M.mancha(ctx, c.x + x, c.y + y - alza, r, 7, g); ctx.fillStyle = '#1c7ed6'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = TINTA; ctx.stroke(); }
  }
  function dibujarValeria(ctx) {
    const v = E.v, anda = v.ruta.length || v.estado === 'sospecha', paso = anda ? Math.sin(v.anda * 1.6) : 0, perdio = modo === 'fin' && E.barra >= 100 && !E.n.final;
    sombra(ctx, v.x, v.y, 42);
    const cara = modo === 'cierre' || perdio ? 'sorpresa' : E.n.final ? (E.visto ? 'sorpresa' : 'sospecha') : v.estado === 'sospecha' || v.estado === 'busca' || v.estado === 'mira' ? 'sospecha' : v.estado === 'ruido' || v.estado === 'distraida' ? 'sorpresa' : 'normal';
    const tira = E.n.final && E.visto && v.tiro > 1;
    E.vale.dibujar(ctx, v.x, v.y - Math.abs(paso) * 6, S, { cara, giro: paso * 2.6, sx: Math.cos(v.ang) < -0.15 ? -1 : 1, brazoR: [10 + paso * 20, 10], brazoL: v.estado === 'distraida' || tira || perdio ? [-140, -10] : v.estado === 'sospecha' ? [-60, -96] : [-10 + paso * 20, -10], cabeza: v.estado === 'distraida' ? Math.sin(reloj * 5) * 8 : 0 });
  }
  function dibujarPiso(ctx) {
    const t = tarea(), { n } = E;
    // los muebles donde te puedes esconder tienen una alfombrita verde
    if (!n.final) n.muebles.forEach(([tipo], i) => { if (!L.MUEBLES[tipo].esconde) return; const b = E.bases[i], g = 9 + Math.sin(reloj * 3 + i) * 3; ctx.save(); ctx.globalAlpha = 0.85; ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = '#2FB57E'; ctx.fillStyle = 'rgba(47,181,126,.28)'; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2 + 20 + g, b.h / 2 + 14 + g * 0.6, 0, 0, M.TAU); ctx.fill(); ctx.stroke(); ctx.restore(); });
    if (listo()) { const g = 0.5 + Math.sin(reloj * 6) * 0.25; ctx.fillStyle = `rgba(99,230,190,${g})`; ctx.beginPath(); ctx.ellipse(n.salida, 30, 78, 30, 0, 0, M.TAU); ctx.fill(); }
    dibujarVista(ctx);
    if (t && t.tipo === 'espera') {
      const [x, y] = t.en, r = 44 + Math.sin(reloj * 5) * 4;
      ctx.lineWidth = 9; ctx.strokeStyle = '#FF4B6E'; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, M.TAU); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  function dibujarCosas(ctx) {
    const { n } = E, c = E.cam, v = E.v, t = tarea(), cosas = [];
    n.muebles.forEach(([tipo, x, y], i) => cosas.push([y, () => { ctx.globalAlpha = c.dentro === i ? 0.8 : 1; M.ponerObjeto(ctx, mue[tipo], x, y); ctx.globalAlpha = 1; }]));
    cosas.push([c.dentro >= 0 ? n.muebles[c.dentro][2] - 1 : c.y, () => dibujarCamila(ctx)], [v.y, () => dibujarValeria(ctx)]);
    for (const g of E.globos) if (g.vivo) cosas.push([g.y, () => { sombra(ctx, g.x, g.y, 20); M.ponerObjeto(ctx, mue.globo, g.x, g.y - 4 - Math.abs(Math.sin(reloj * 2 + g.x)) * 8); }]);
    if (t && t.tipo === 'junta') t.puntos.forEach(([x, y], i) => { if (!t.hechos.has(i)) cosas.push([y, () => { sombra(ctx, x, y + 6, 30); M.ponerObjeto(ctx, obj[t.objeto], x, y - (t.objeto === 'vestido' ? 48 : 26) - Math.abs(Math.sin(reloj * 3 + i)) * 10, t.objeto === 'vestido' ? 0.85 : 0.92); }]); });
    if (modo === 'cierre') {
      const k = M.suave(acotar(E.cierre / 1.1, 0, 1)), b = Math.abs(Math.sin(reloj * 7)) * 12;
      cosas.push([524, () => mateo.dibujar(ctx, M.mezclar(800, 478, k), 524 - b, S, { cara: 'feliz', brazoR: [60, 20], brazoL: [-150, -10] })], [523, () => daniela.dibujar(ctx, M.mezclar(-80, 242, k), 523 - b, S, { cara: 'feliz', brazoL: [-60, -20], brazoR: [150, 10] })]);
    }
    cosas.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
    if (t && t.tipo === 'espera') {
      const [x, y] = t.en, alto = t.tapa ? 250 : 220;
      if (t.prog > 0) { ctx.lineWidth = 18; ctx.strokeStyle = TINTA; ctx.beginPath(); ctx.arc(x, y - alto, 27, 0, M.TAU); ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.strokeStyle = '#FF4B6E'; ctx.beginPath(); ctx.arc(x, y - alto, 27, -Math.PI / 2, -Math.PI / 2 + t.prog * M.TAU); ctx.stroke(); } else globo(ctx, t.texto, x, y - alto + 14 + Math.sin(reloj * 5) * 5, 28, '#FFCE2E');
    }
    if (c.dentro >= 0 && c.tDentro < 1.3) globo(ctx, c.delatada ? '¡Me vio entrar!' : 'Shhh…', c.x, c.y - 170, 27, c.delatada ? '#FFC9D4' : '#fff');
    for (const q of E.tiros) { const x = M.mezclar(q.x0, q.x1, q.t), y = M.mezclar(q.y0, q.y1, q.t) - Math.sin(q.t * Math.PI) * 90; M.ponerObjeto(ctx, obj.gota, x, y, 0.7, reloj * 8); }
    const f = E.fid;
    fideo.dibujar(ctx, f.x, f.y, 0.2, { alas: Math.sin(reloj * 24) * 34 + 8, sx: f.sx, cara: E.visto && !n.final ? 'susto' : 'normal' });
    if (v.tDice > 0 && modo !== 'cierre') globo(ctx, v.dice, v.x, v.y - 196, 28, v.estado === 'sospecha' ? '#FFE3E8' : '#fff');
    if (v.estado === 'sospecha' && !n.final && Math.sin(reloj * 14) > -0.2) rotulo(ctx, '!', v.x + 52, v.y - 150, 58, '#FF4B6E');
  }
  function dibujarMarcador(ctx) {
    const { n } = E, k = E.barra / 100;
    M.franja(ctx);
    rotulo(ctx, n.nombre, 20, 36, 32, TINTA, { ancho: 0, alinear: 'left' });
    rotulo(ctx, `Día ${n.dia}${n.final ? '' : ` · ${Math.floor(E.t / 60)}:${String(Math.floor(E.t % 60)).padStart(2, '0')}`}`, 20, 69, 22, '#6b5a4c', { ancho: 0, alinear: 'left', letra: M.TEXTO });
    const y = ARRIBA + 12, sube = E.visto && !n.final;
    ctx.save(); if (sube) ctx.translate(Math.sin(reloj * 60) * 3, 0);
    M.cajaRedonda(ctx, 16, y, 688, 46, 23, '#fff', 5, 3);
    if (k > 0.01) { ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(20, y + 4, 680, 38, 19) : ctx.rect(20, y + 4, 680, 38); ctx.clip(); ctx.fillStyle = n.final ? '#FF8FAB' : k < 0.5 ? '#FFCE2E' : k < 0.75 ? '#FF922B' : '#FF4B6E'; ctx.fillRect(20, y + 4, 680 * k, 38); ctx.restore(); }
    rotulo(ctx, n.final ? `¡Esta sí soy yo! ${Math.floor(E.barra)} %` : k > 0.75 ? '¡Casi te reconoce!' : '¿Te conozco…?', 360, y + 25, 27, TINTA, { ancho: 0 });
    ctx.restore();
    // la tira de abajo: qué falta
    const y0 = pisoY + L.ALTO;
    ctx.fillStyle = '#FFF3D1'; ctx.fillRect(-300, y0, 1320, 900); ctx.fillStyle = TINTA; ctx.fillRect(-300, y0 - 3, 1320, 6);
    const t = tarea(), ym = y0 + abajo / 2;
    if (n.final) rotulo(ctx, 'Que Valeria te vea. ¡Sin miedo!', 360, ym, 36, '#D6336C', { ancho: 0 });
    else if (!t) rotulo(ctx, '¡Sal por la puerta!', 24, ym, 38, '#1f8a5f', { ancho: 0, alinear: 'left' });
    else if (t.tipo === 'espera') rotulo(ctx, t.tapa ? 'Métete en el probador' : 'Mírate en el espejo', 24, ym, 34, TINTA, { ancho: 0, alinear: 'left' });
    else t.puntos.forEach((_, i) => { ctx.globalAlpha = i < t.hechos.size ? 1 : 0.28; M.ponerObjeto(ctx, obj[t.objeto], 54 + i * 82, ym, t.objeto === 'vestido' ? 0.72 : 0.86); ctx.globalAlpha = 1; if (i < t.hechos.size) rotulo(ctx, '✓', 78 + i * 82, ym + 20, 34, '#63E6BE'); });
  }
  function dibujarIntro(ctx) {
    const { n } = E, a = acotar(E.intro / 0.35, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    const y = pisoY + 330;
    M.cajaRedonda(ctx, 50, y, 620, 330, 30, n.final ? '#FFE3EC' : '#fff', 7, 8);
    rotulo(ctx, `Día ${n.dia} · ${n.nombre}`, 360, y + 54, 44, '#FF4B6E', { ancho: 0 });
    const r = parrafo(ctx, n.dicho, 360, y + 110, 550, 29, TINTA, { ancho: 0, letra: M.TEXTO });
    parrafo(ctx, n.pista, 360, y + 130 + r * 36, 550, 32, n.final ? '#D6336C' : '#1f8a5f', { ancho: 0 });
    ctx.restore();
  }
  function dibujar() {
    if (!E) return dibujarPortada();
    if (!sala) pintarSala();
    const ctx = escena.limpiar();
    ctx.save();
    fx.desplazar(ctx);
    ctx.drawImage(sala, 0, ARRIBA, 720, pared + L.ALTO);
    if (!E.n.final) { M.ponerObjeto(ctx, listo() ? mue.puertaAbierta : mue.puerta, E.n.salida, pisoY); if (listo()) rotulo(ctx, 'SALIDA', E.n.salida, pisoY - 128, 30 + Math.sin(reloj * 6) * 2, '#63E6BE'); }
    ctx.save(); ctx.translate(0, pisoY); dibujarPiso(ctx); dibujarCosas(ctx); ctx.restore();
    fx.dibujar(ctx);
    ctx.restore();
    dibujarMarcador(ctx);
    if (modo === 'cierre' && E.cierre > 0.8) { rotulo(ctx, '«Sí, soy un desastre…', 360, pisoY + 640, 50, '#fff'); if (E.cierre > 1.9) rotulo(ctx, 'y así me quisieron.»', 360, pisoY + 706, 58, '#FFCE2E'); }
    if (E.intro > 0 && modo === 'juego') dibujarIntro(ctx);
    if (palanca && modo === 'juego') { ctx.save(); ctx.globalAlpha = 0.5; ctx.lineWidth = 6; ctx.strokeStyle = TINTA; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(palanca.ox, palanca.oy, 78, 0, M.TAU); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#FF4B6E'; ctx.beginPath(); ctx.arc(palanca.ox + palanca.x * 58, palanca.oy + palanca.y * 58, 36, 0, M.TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  // La portada: Valeria pasa con su mirada y Camila se asoma detrás del perchero.
  function dibujarPortada() {
    const ctx = escena.limpiar('#FFC9DE');
    ctx.fillStyle = '#FFB8D2'; for (let i = -4; i < 13; i++) ctx.fillRect(i * 80, -400, 40, 2400);
    const { piso, alto } = Juegos.hueco(escena), y = piso + 12, z = Math.min(1.1, (alto + 10) / (S * 1080)), vx = 480 + Math.sin(reloj * 0.8) * 130, izq = Math.cos(reloj * 0.8) < 0;
    ctx.fillStyle = '#D9B48A'; ctx.fillRect(-300, y - 34, 1320, 1700); ctx.fillStyle = TINTA; ctx.fillRect(-300, y - 38, 1320, 6);
    if (z < 0.55) return; // en pantallas chicas no caben: mejor el título limpio
    const d = izq ? -1 : 1, c = muneco.get('camila-dulce').listo, v = muneco.get('valeria').listo;
    ctx.beginPath(); ctx.moveTo(vx, y - 6); ctx.lineTo(vx + d * 300, y - 60); ctx.lineTo(vx + d * 300, y + 60); ctx.closePath(); ctx.fillStyle = 'rgba(255,212,40,.6)'; ctx.fill();
    if (c) c.dibujar(ctx, 150 + Math.sin(reloj * 1.6) * 12, y - 8, S * z, { cara: izq ? 'susto' : 'normal' });
    M.ponerObjeto(ctx, mue.perchero, 150, y, z * 0.92);
    if (v) v.dibujar(ctx, vx, y - 4 - Math.abs(Math.sin(reloj * 6)) * 5, S * z, { cara: 'sospecha', sx: d, giro: Math.sin(reloj * 6) * 2, brazoL: [-60, -96] });
  }

  // ───────────── pantallas ─────────────
  const abierto = (i) => i === 0 || Boolean((leer('escondite')[L.NIVELES[i - 1].id] || {}).estrellas);
  function pintarNiveles() {
    const datos = leer('escondite');
    $('niveles').replaceChildren(...L.NIVELES.map((n, i) => {
      const d = datos[n.id] || {}, b = document.createElement('button');
      b.type = 'button'; b.className = 'opcion'; b.disabled = !abierto(i);
      b.innerHTML = '<b></b><span class="nota"></span><small></small>';
      b.querySelector('.nota').textContent = b.disabled ? '🔒' : d.estrellas ? '⭐'.repeat(d.estrellas) : '▶';
      b.querySelector('b').textContent = n.nombre;
      b.querySelector('small').textContent = b.disabled ? '' : `Día ${n.dia}${d.tiempo && !n.final ? ` · tu mejor: ${d.tiempo} s` : ''}`;
      b.setAttribute('aria-label', b.disabled ? `${n.nombre}. Termina «${L.NIVELES[i - 1].nombre}» para abrirlo` : `${n.nombre}. ${b.querySelector('small').textContent}`);
      b.onclick = () => empezar(n);
      return b;
    }));
  }
  function terminar(gano) {
    modo = 'fin'; palanca = null; anuncios.terminoPartida();
    const { n } = E, i = L.NIVELES.indexOf(n), tiempo = Math.round(E.t);
    Sonido.parar();
    if (!gano) { Sonido.efecto('pierde'); fx.sacudir(10); decir('¡Eres TÚ!', 9); } else if (!n.final) { Sonido.efecto('gana'); fx.confeti(720); }
    const r = gano ? L.retos(n, { maximo: E.maximo, tiempo }) : [], est = r.filter(Boolean).length;
    if (gano) { const d = leer('escondite')[n.id] || {}; guardar('escondite', { [n.id]: { estrellas: Math.max(est, d.estrellas || 0), tiempo: Math.min(tiempo, d.tiempo || 1e4) } }); }
    $('fin-titulo').textContent = !gano ? '¡Te reconoció!' : n.final ? '¡Esta sí soy yo!' : '¡Ni se enteró!';
    $('fin-estrellas').textContent = gano ? '⭐'.repeat(est) + '☆'.repeat(3 - est) : '🤨';
    $('fin-dicho').textContent = !gano ? 'Valeria: «¡Espera! ¿Tú no eres la de los lentes con cinta?»' : n.final ? 'Treinta días escondiéndose… y en la boda, delante de todos, Camila se quedó.' : 'Valeria: «Juraría que la conozco…»';
    $('fin-detalle').textContent = !gano ? 'Consejo: métete detrás de los muebles con borde verde, o mándale a Fideo.' : n.final ? `Manchas de pintura: ${E.manchas.length}. Ganas de esconderse: 0.` : `${r[1] ? '⭐' : '☆'} Que casi no te viera · ${r[2] ? '⭐' : '☆'} En menos de ${n.meta} s (tardaste ${tiempo})`;
    $('boton-revivir').hidden = gano || E.revivio;
    $('boton-revivir').textContent = anuncios.hay() ? 'Ver un anuncio: Fideo te salva' : 'Fideo te salva: seguir';
    const sig = L.NIVELES[i + 1];
    $('boton-siguiente').hidden = !(gano && sig);
    if (sig) $('boton-siguiente').textContent = `Siguiente: ${sig.nombre}`;
    $('boton-otra').classList.toggle('boton-claro', gano && Boolean(sig));
    const e = Juegos.enlaceCapitulo(n.cap, 'escondite'); $('enlace-historia').href = e.href; $('enlace-historia').textContent = e.texto;
    $('fin-aviso').textContent = '';
    $('boton-fideo').hidden = true;
    pintarNiveles();
    setTimeout(() => { if (modo === 'fin') mostrar('p-fin'); }, n.final ? 100 : 1200);
  }
  const alMenu = () => { modo = 'inicio'; E = null; Sonido.parar(); Sonido.seguir(); $('boton-fideo').hidden = true; pintarNiveles(); mostrar('p-inicio'); };
  $('boton-otra').onclick = () => empezar(E.n);
  $('boton-siguiente').onclick = () => empezar(L.NIVELES[L.NIVELES.indexOf(E.n) + 1]);
  $('boton-reiniciar').onclick = () => { Sonido.seguir(); empezar(E.n); };
  $('boton-menu').onclick = alMenu; $('boton-salir').onclick = alMenu;
  $('boton-revivir').onclick = async () => {
    $('boton-revivir').disabled = true;
    const si = await anuncios.premio();
    $('boton-revivir').disabled = false;
    if (!si || modo !== 'fin') return;
    // Fideo se la lleva a mirar para otro lado: conservas lo que ya hiciste y sigues desde la entrada
    E.revivio = true; E.barra = 25; E.sinVer = 9; E.visto = false; E.fideos++;
    Object.assign(E.cam, { x: E.n.inicio[0], y: E.n.inicio[1], dentro: -1, enfria: 0, delatada: false });
    modo = 'juego'; mostrar(null); $('boton-fideo').hidden = false;
    usarFideo(); Sonido.fondoMusical('sigilo');
  };
  $('boton-compartir').onclick = () => Juegos.compartir(E.n.final ? '¡Terminé «¡Que no te reconozca!»! En la boda, Camila no se escondió 💙👓' : E.barra >= 100 ? 'Valeria me reconoció 🤨 ¿Tú puedes pasar sin que te vea?' : `Valeria ni se enteró en «${E.n.nombre}» 🤫👓 ¿Tú puedes?`, (t) => { $('fin-aviso').textContent = t; });
  Juegos.botonSonido();
  Juegos.ponerPausa({ puede: () => modo === 'juego', pausar: () => { modo = 'pausa'; palanca = null; Sonido.suspender(); mostrar('p-pausa'); }, seguir: () => { modo = 'juego'; teclas.limpiar(); Sonido.seguir(); mostrar(null); } });

  // ───────────── el dedo: la palanca aparece donde tocas ─────────────
  const lienzo = $('lienzo');
  lienzo.addEventListener('pointerdown', (e) => { if (modo !== 'juego' || palanca) return; e.preventDefault(); const p = escena.aMundo(e); palanca = { id: e.pointerId, ox: p.x, oy: p.y, x: 0, y: 0 }; try { lienzo.setPointerCapture(e.pointerId); } catch { /* dedo ya levantado */ } });
  lienzo.addEventListener('pointermove', (e) => {
    if (!palanca || e.pointerId !== palanca.id) return;
    const p = escena.aMundo(e), dx = p.x - palanca.ox, dy = p.y - palanca.oy, d = Math.hypot(dx, dy);
    if (d < 12) { palanca.x = palanca.y = 0; return; }
    const f = Math.min(1, d / 62); palanca.x = (dx / d) * f; palanca.y = (dy / d) * f;
    if (d > 110) { palanca.ox += (dx / d) * (d - 110); palanca.oy += (dy / d) * (d - 110); } // si te alejas mucho, la palanca te sigue
  });
  const soltar = (e) => { if (palanca && e.pointerId === palanca.id) palanca = null; };
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
  $('boton-fideo').onclick = () => { usarFideo(); $('boton-fideo').blur(); };
  window.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'f' || e.key === 'F') && modo === 'juego' && !e.repeat) { usarFideo(); e.preventDefault(); } });

  (async () => {
    try {
      disponer();
      const listos = Promise.all(['camila-dulce', 'valeria'].map(async (id) => { const p = pedirMuneco(id); p.listo = await p; }));
      const usa = ['caja', 'regalo', 'vestido', 'lentes', 'gota'];
      [fideo, obj, mue] = await Promise.all([M.Muneco.crear('fideo', 0.24 * zoom()), M.crearObjetos(Object.fromEntries(usa.map((k) => [k, Objetos.OBJETOS[k]])), zoom()), M.crearObjetos(Muebles, zoom()), listos, Juegos.letras()]);
      { const c = $('cara-fideo').getContext('2d'); fideo.dibujar(c, 48, 40, 0.36, { alas: 10 }); }
      pintarNiveles();
      $('cargando').hidden = true;
      M.crearCiclo(avanzar, dibujar).iniciar();
      window.__listo = true;
    } catch (err) { $('cargando').textContent = 'No cargó. Vuelve a abrir la página.'; console.error(err); }
  })();
  window.__juego = { get E() { return E; }, get modo() { return modo; }, set mando(m) { mandoFijo = m; }, avanzar, dibujar, empezar, usarFideo, escena, L };
})();
