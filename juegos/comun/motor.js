// motor.js — lo que comparten los tres juegos: lienzo, ciclo, dedo/teclado, dibujos SVG → imagen, muñecos y efectos.
// El mundo mide 720 de ancho; el alto se adapta al teléfono (entre 1152 y 1560).
(function (global) {
  'use strict';
  const TINTA = '#1c1410';
  const LETRA = '"Bagel Fat One", system-ui, sans-serif';
  const TEXTO = '"Zen Maru Gothic", system-ui, sans-serif';
  const TAU = Math.PI * 2;
  const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
  const mezclar = (a, b, t) => a + (b - a) * t;
  const azar = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const elegir = (lista) => lista[(Math.random() * lista.length) | 0];
  const suave = (t) => t * t * (3 - 2 * t);
  const rebote = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); // sale, se pasa un poquito y vuelve

  // ───────────── dibujos ─────────────
  // Convierte un trozo de SVG (con su caja x y w h) en un lienzo ya pintado: dibujar un lienzo es muy barato.
  function pintarSvg(svg, caja, escala) {
    const [x, y, w, h] = caja;
    const W = Math.max(1, Math.ceil(w * escala)), H = Math.max(1, Math.ceil(h * escala));
    const texto = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${W}" height="${H}">${svg}</svg>`;
    return new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        c.getContext('2d').drawImage(img, 0, 0, W, H);
        ok({ img: c, caja });
      };
      img.onerror = () => mal(new Error('no se pudo pintar un dibujo'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(texto);
    });
  }

  function cargarImagen(src) {
    return new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => mal(new Error(`no cargó ${src}`));
      img.src = src;
    });
  }

  // Un objeto suelto (lentes, anillo, globo…): dibujado en su caja, con el punto (0,0) como centro.
  async function crearObjetos(mapa, escala) {
    const salida = {};
    await Promise.all(Object.entries(mapa).map(async ([id, { caja, svg }]) => { salida[id] = await pintarSvg(svg, caja, escala); }));
    return salida;
  }
  function ponerObjeto(ctx, obj, x, y, s = 1, giro = 0, sx = 1) {
    const [bx, by, bw, bh] = obj.caja;
    ctx.save();
    ctx.translate(x, y);
    if (giro) ctx.rotate(giro);
    ctx.scale(s * sx, s);
    ctx.drawImage(obj.img, bx, by, bw, bh);
    ctx.restore();
  }

  // ───────────── muñecos ─────────────
  // Un personaje de la serie partido en piezas (comun/munecos/*.js). Pose: { cara, brazoL: [hombro, codo], brazoR,
  // cabeza, giro, sx, sy, extras, alas }. Los ángulos son los mismos de los videos (grados).
  const GRADOS = Math.PI / 180;
  class Muneco {
    static async crear(id, escalaMax) {
      const m = new Muneco();
      const d = global.Munecos[id];
      if (!d) throw new Error(`no está el muñeco ${id}`);
      m.d = d;
      const e = escalaMax * d.escala;
      const pintar = (g) => (g.svg ? pintarSvg(g.svg, g.caja, e) : Promise.resolve(null));
      m.partes = await Promise.all(d.partes.map(async (p) => ({ ...p, dib: await pintar(p) })));
      m.caras = {};
      m.extras = {};
      await Promise.all([
        ...Object.entries(d.caras).map(async ([n, g]) => { m.caras[n] = await pintar(g); }),
        ...Object.entries(d.extras).map(async ([n, g]) => { m.extras[n] = await pintar(g); }),
      ]);
      m.porNombre = Object.fromEntries(m.partes.map((p) => [p.n, p]));
      return m;
    }

    // x,y: los pies (en Fideo, su centro). s: escala (Camila completa mide ~1050 × s).
    dibujar(ctx, x, y, s, pose = {}) {
      const { d } = this;
      const e = s * d.escala;
      ctx.save();
      ctx.translate(x, y);
      if (pose.giro) ctx.rotate(pose.giro * GRADOS);
      ctx.scale(e * (pose.sx ?? 1), e * (pose.sy ?? 1));
      ctx.translate(-d.ancla[0], -d.ancla[1]);
      const giros = {
        brazoL: (pose.brazoL || [0, 0])[0], antebrazoL: (pose.brazoL || [0, 0])[1],
        brazoR: (pose.brazoR || [0, 0])[0], antebrazoR: (pose.brazoR || [0, 0])[1],
        cabeza: pose.cabeza || 0, alaL: pose.alas || 0, alaR: -(pose.alas || 0),
      };
      const girar = (p) => {
        if (p.padre && this.porNombre[p.padre]) girar(this.porNombre[p.padre]);
        const g = giros[p.n];
        if (g && p.piv) { ctx.translate(p.piv[0], p.piv[1]); ctx.rotate(g * GRADOS); ctx.translate(-p.piv[0], -p.piv[1]); }
      };
      const poner = (dib) => { if (dib) ctx.drawImage(dib.img, dib.caja[0], dib.caja[1], dib.caja[2], dib.caja[3]); };
      const conCara = this.porNombre.cabeza ? 'cabeza' : 'cuerpo';
      for (const p of this.partes) {
        if (p.n === 'lentes' && pose.sinLentes) continue;
        ctx.save();
        girar(p);
        poner(p.dib);
        if (p.n === conCara) {
          poner(this.caras[pose.cara || 'normal'] || this.caras.normal);
          for (const x2 of pose.extras || []) poner(this.extras[x2]);
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // ───────────── texto con contorno (como los letreros de los videos) ─────────────
  function rotulo(ctx, texto, x, y, tam, color = '#fff', { borde = TINTA, ancho = tam * 0.22, letra = LETRA, giro = 0, alinear = 'center', alfa = 1 } = {}) {
    ctx.save();
    ctx.translate(x, y);
    if (giro) ctx.rotate(giro);
    ctx.globalAlpha *= alfa;
    ctx.font = `${letra === TEXTO ? '900 ' : ''}${tam}px ${letra}`;
    ctx.textAlign = alinear;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    if (ancho) { ctx.strokeStyle = borde; ctx.lineWidth = ancho; ctx.strokeText(texto, 0, 0); }
    ctx.fillStyle = color;
    ctx.fillText(texto, 0, 0);
    ctx.restore();
  }

  function cajaRedonda(ctx, x, y, w, h, r, relleno, grosor = 5, sombra = 0) {
    const trazar = (dx, dy) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + dx, y + dy, w, h, r) : ctx.rect(x + dx, y + dy, w, h); };
    if (sombra) { trazar(sombra, sombra); ctx.fillStyle = TINTA; ctx.fill(); }
    trazar(0, 0);
    ctx.fillStyle = relleno; ctx.fill();
    if (grosor) { ctx.strokeStyle = TINTA; ctx.lineWidth = grosor; ctx.stroke(); }
  }

  // La franja de arriba, donde van el marcador y los botones: nada del juego se mezcla con ella.
  function franja(ctx, alto = 96, color = '#FFF3D1') { ctx.fillStyle = color; ctx.fillRect(-200, -200, 1120, alto + 200); ctx.fillStyle = TINTA; ctx.fillRect(-200, alto - 5, 1120, 5); }
  // Una mancha de pintura redondeada, con picos suaves.
  function mancha(ctx, x, y, r, n = 9, giro = 0) {
    const p = [];
    for (let i = 0; i < n * 2; i++) { const a = giro + (i * Math.PI) / n, k = i % 2 ? r * (0.62 + 0.1 * ((i * 7) % 3)) : r * (0.92 + 0.13 * ((i * 5) % 4)); p.push([x + k * Math.cos(a), y + k * Math.sin(a)]); }
    const ult = p[p.length - 1];
    ctx.beginPath(); ctx.moveTo((p[0][0] + ult[0]) / 2, (p[0][1] + ult[1]) / 2);
    p.forEach(([a, b], i) => { const q = p[(i + 1) % p.length]; ctx.quadraticCurveTo(a, b, (a + q[0]) / 2, (b + q[1]) / 2); });
    ctx.closePath();
  }

  // ───────────── efectos: chispas, corazones, confeti y letreros que saltan ─────────────
  class Efectos {
    constructor() { this.lista = []; this.temblor = 0; this.calma = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)').matches : false; }
    chispas(x, y, color = '#FFCE2E', n = 8, fuerza = 260) {
      for (let i = 0; i < n; i++) { const a = azar(TAU), v = azar(0.4, 1) * fuerza; this.lista.push({ tipo: 'chispa', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, dura: azar(0.3, 0.6), color, tam: azar(7, 14), g: 300 }); }
    }
    gotas(x, y, n = 14, color = '#1c7ed6') {
      for (let i = 0; i < n; i++) { const a = azar(TAU), v = azar(80, 420); this.lista.push({ tipo: 'gota', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, dura: azar(0.4, 0.8), color, tam: azar(6, 18), g: 900 }); }
    }
    corazones(x, y, n = 5) {
      for (let i = 0; i < n; i++) this.lista.push({ tipo: 'corazon', x: x + azar(-40, 40), y: y + azar(-20, 20), vx: azar(-40, 40), vy: azar(-180, -90), t: 0, dura: azar(0.8, 1.3), color: elegir(['#FF4B6E', '#FF8FAB']), tam: azar(14, 26), g: 0 });
    }
    confeti(w, n = 70) {
      for (let i = 0; i < n; i++) this.lista.push({ tipo: 'confeti', x: azar(w), y: azar(-420, -20), vx: azar(-40, 40), vy: azar(160, 340), t: 0, dura: 5, color: elegir(['#FF4B6E', '#FFCE2E', '#5BC8F5', '#7C5CFA', '#2FB57E', '#fff']), tam: azar(10, 20), g: 0, giro: azar(TAU), vg: azar(-6, 6) });
    }
    letrero(texto, x, y, tam = 54, color = '#fff', dura = 0.9) { this.lista.push({ tipo: 'letrero', texto, x, y, vx: 0, vy: -46, t: 0, dura, color, tam, g: 0, giro: azar(-0.09, 0.09) }); }
    sacudir(f) { if (!this.calma) this.temblor = Math.max(this.temblor, f); }
    avanzar(dt) {
      this.temblor = Math.max(0, this.temblor - dt * 46);
      for (const p of this.lista) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vg) p.giro += p.vg * dt; }
      this.lista = this.lista.filter((p) => p.t < p.dura);
    }
    desplazar(ctx) { if (this.temblor > 0) ctx.translate(azar(-1, 1) * this.temblor, azar(-1, 1) * this.temblor); }
    dibujar(ctx) {
      for (const p of this.lista) {
        const k = p.t / p.dura;
        if (p.tipo === 'letrero') { const s = k < 0.2 ? rebote(k / 0.2) : 1; rotulo(ctx, p.texto, p.x, p.y, p.tam * s, p.color, { giro: p.giro, alfa: k > 0.7 ? (1 - k) / 0.3 : 1 }); continue; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = p.tipo === 'confeti' ? 1 : 1 - k * k;
        ctx.fillStyle = p.color; ctx.strokeStyle = TINTA; ctx.lineWidth = 2.5;
        if (p.tipo === 'gota') { ctx.beginPath(); ctx.arc(0, 0, p.tam * (1 - k * 0.5), 0, TAU); ctx.fill(); ctx.stroke(); }
        else if (p.tipo === 'corazon') { corazon(ctx, p.tam); ctx.fill(); ctx.stroke(); }
        else if (p.tipo === 'confeti') { ctx.rotate(p.giro); ctx.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2 * Math.abs(Math.cos(p.t * 5)) + 2); }
        else { estrella(ctx, p.tam * (1 - k * 0.6)); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      }
    }
  }
  function corazon(ctx, r) { ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.7, -r * 1.2, 0, -r * 0.4); ctx.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.6, -r * 0.2, 0, r * 0.9); ctx.closePath(); }
  function estrella(ctx, r, puntas = 4, hondo = 0.38) { ctx.beginPath(); for (let i = 0; i < puntas * 2; i++) { const a = (i * Math.PI) / puntas - Math.PI / 2, q = i % 2 ? r * hondo : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); }

  // ───────────── escenario: lienzo que llena su caja, ciclo de juego y coordenadas del dedo ─────────────
  class Escenario {
    constructor(lienzo, { altoMin = 1152, altoMax = 1560, altoFijo = 0 } = {}) {
      this.lienzo = lienzo;
      this.ctx = lienzo.getContext('2d');
      this.ancho = 720; this.alto = 1280; this.k = 1; this.ox = 0; this.oy = 0;
      this.limites = [altoMin, altoMax, altoFijo];
      this.alCambiar = null;
      const medir = () => this.medir();
      global.addEventListener('resize', medir);
      if (global.ResizeObserver) new ResizeObserver(medir).observe(lienzo.parentElement);
      this.medir();
    }
    medir() {
      const r = this.lienzo.parentElement.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.lienzo.width = Math.round(r.width * dpr);
      this.lienzo.height = Math.round(r.height * dpr);
      const [min, max, fijo] = this.limites;
      const alto = fijo || acotar((r.height / r.width) * 720, min, max);
      this.k = Math.min(this.lienzo.width / 720, this.lienzo.height / alto);
      this.dpr = dpr;
      this.ox = (this.lienzo.width - 720 * this.k) / 2;
      this.oy = (this.lienzo.height - alto * this.k) / 2;
      if (alto !== this.alto) { this.alto = alto; if (this.alCambiar) this.alCambiar(); }
    }
    aMundo(ev) {
      const r = this.lienzo.getBoundingClientRect();
      return { x: ((ev.clientX - r.left) * this.dpr - this.ox) / this.k, y: ((ev.clientY - r.top) * this.dpr - this.oy) / this.k };
    }
    limpiar(color = '#FFF3D1') {
      const c = this.ctx;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = color; c.fillRect(0, 0, this.lienzo.width, this.lienzo.height);
      c.setTransform(this.k, 0, 0, this.k, this.ox, this.oy);
      return c;
    }
    // Llena el mundo con una imagen de 9:16 (recorta lo que sobre).
    fondo(img, anclaY = 0.5) {
      const iw = img.width, ih = img.height, s = Math.max(720 / iw, this.alto / ih);
      this.ctx.drawImage(img, (720 - iw * s) / 2, (this.alto - ih * s) * anclaY, iw * s, ih * s);
    }
  }

  // Ciclo: avanzar(dt en segundos) y dibujar(). dt se limita para que volver de otra pestaña no dé un salto.
  function crearCiclo(avanzar, dibujar) {
    let previo = 0, activo = false, id = 0;
    const paso = (t) => {
      if (!activo) return;
      id = requestAnimationFrame(paso);
      const dt = Math.min(0.034, previo ? (t - previo) / 1000 : 0.016);
      previo = t;
      avanzar(dt);
      dibujar();
    };
    return {
      iniciar() { if (!activo) { activo = true; previo = 0; id = requestAnimationFrame(paso); } },
      parar() { activo = false; cancelAnimationFrame(id); },
      get activo() { return activo; },
    };
  }

  // Teclas apretadas (flechas y WASD) como dirección.
  function crearTeclas() {
    const abajo = new Set();
    const MAPA = { ArrowLeft: 'izq', a: 'izq', A: 'izq', ArrowRight: 'der', d: 'der', D: 'der', ArrowUp: 'arr', w: 'arr', W: 'arr', ArrowDown: 'aba', s: 'aba', S: 'aba' };
    global.addEventListener('keydown', (e) => { const m = MAPA[e.key]; if (m && !e.ctrlKey && !e.metaKey) { abajo.add(m); if (e.key.startsWith('Arrow')) e.preventDefault(); } });
    global.addEventListener('keyup', (e) => { const m = MAPA[e.key]; if (m) abajo.delete(m); });
    global.addEventListener('blur', () => abajo.clear());
    return { get x() { return (abajo.has('der') ? 1 : 0) - (abajo.has('izq') ? 1 : 0); }, get y() { return (abajo.has('aba') ? 1 : 0) - (abajo.has('arr') ? 1 : 0); }, limpiar: () => abajo.clear() };
  }

  global.Motor = { TINTA, LETRA, TEXTO, TAU, acotar, mezclar, azar, elegir, suave, rebote, pintarSvg, cargarImagen, crearObjetos, ponerObjeto, Muneco, rotulo, cajaRedonda, franja, mancha, Efectos, corazon, estrella, Escenario, crearCiclo, crearTeclas };
})(globalThis);
