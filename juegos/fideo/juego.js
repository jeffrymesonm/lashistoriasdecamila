// juego.js — "Fideo, el espía": vuela, atrapa los lentes de Camila y esquiva la pintura de Valeria.
(function () {
  'use strict';
  const { $, leer, guardar, mostrar } = Juegos;
  const M = Motor, L = LogicaFideo;
  const { acotar, azar, elegir, rotulo } = M;
  const anuncios = Juegos.crearAnuncios('fideo');
  const escena = new M.Escenario($('lienzo'));
  const teclas = M.crearTeclas();
  const fx = new M.Efectos();
  const S_FIDEO = 0.62, S_VALE = 0.3;
  const RADIO = 30; // el cuerpo de Fideo, sin las alas
  let img = {}, obj = {}, fideoM, vales = {};
  let E = null; // la partida
  let modo = 'inicio';
  let reloj = 0;
  let dedo = null;

  const pies = () => escena.alto - 22;
  const cabezaVale = () => pies() - 350;
  const topeAbajo = () => cabezaVale() + 40;

  function partidaNueva() {
    return {
      t: 0, puntos: 0, vidas: 3, combo: 0, comboT: 0, iman: 0, lugar: 0, lugarT: 0, vuelta: 1, cortina: 0, revivio: false,
      f: { x: 360, y: escena.alto * 0.45, vx: 0, inv: 0, azul: 0, feliz: 0, mira: 1 },
      v: { x: 360, estado: 'camina', t: 0, espera: 2.2, tipo: 'uno', gotero: 13, mira: 1 },
      cosas: [], gotas: [], manchas: [], hilera: 0.8, especial: 9, racha: 0, robos: 0,
    };
  }

  // ───────────── reglas ─────────────
  function sumar(tipo, x, y) {
    E.combo++; E.comboT = 2.6;
    const mult = L.multiplicador(E.combo), p = L.PUNTOS[tipo] * mult;
    E.puntos += p;
    fx.letrero(`+${p}`, x, y - 34, 34 + mult * 4, tipo === 'lentes' ? '#fff' : '#FFCE2E', 0.6);
    return mult;
  }
  function tomar(c) {
    c.fuera = true;
    if (c.tipo === 'corazon') {
      if (E.vidas < 3) { E.vidas++; fx.letrero('¡Un corazón!', c.x, c.y - 40, 40, '#FF8FAB'); } else sumar('corazon', c.x, c.y);
      fx.corazones(c.x, c.y); Sonido.efecto('premio');
    } else {
      sumar(c.tipo, c.x, c.y);
      if (c.tipo === 'fideos') { E.iman = 7; fx.letrero('¡Fideos! Todo viene a ti', 360, 260, 40, '#FFCE2E', 1.3); Sonido.efecto('premio'); }
      else if (c.tipo === 'ramo') { fx.letrero('¡El ramo!', c.x, c.y - 60, 52, '#FF8FAB', 1.1); fx.corazones(c.x, c.y, 8); Sonido.efecto('premio'); }
      else Sonido.efecto('toma', Math.min(7, Math.floor(E.combo / 3)));
      fx.chispas(c.x, c.y, c.tipo === 'lentes' ? '#5BC8F5' : '#FFCE2E', 6);
    }
    E.f.feliz = 0.35;
  }
  function golpear(g) {
    E.vidas--; E.f.inv = 2; E.f.azul = 3.5; E.combo = 0;
    fx.gotas(g.x, g.y, 18); fx.sacudir(16);
    fx.letrero('¡PLAF!', E.f.x, E.f.y - 60, 64, '#5BC8F5');
    for (let i = 0; i < 4; i++) E.manchas.push({ x: azar(60, 660), y: azar(200, escena.alto - 480), r: azar(50, 110), t: 0, giro: azar(6) });
    Sonido.efecto('splash');
    if (E.vidas <= 0) terminar();
  }
  function robar() {
    const v = E.v;
    sumar('gotero', v.x, cabezaVale()); E.robos++;
    v.estado = 'llora'; v.t = 4.6; v.gotero = azar(15, 21);
    fx.letrero('¡GOTERO ROBADO!', 360, cabezaVale() - 90, 50, '#FFCE2E', 1.4);
    fx.chispas(E.f.x, E.f.y, '#5BC8F5', 14);
    for (let i = 0; i < 7; i++) E.cosas.push({ tipo: i % 3 === 2 ? 'anillo' : 'lentes', x: 90 + i * 90, y: -40 - (i % 2) * 70, vy: 250, fase: azar(6) });
    Sonido.efecto('premio'); Sonido.efecto('pio');
  }

  function avanzarVale(dt, r) {
    const v = E.v;
    v.t -= dt;
    v.gotero -= dt;
    if (v.estado === 'camina') {
      const dx = E.f.x - v.x;
      if (Math.abs(dx) > 24) { v.mira = Math.sign(dx); v.x = acotar(v.x + Math.sign(dx) * Math.min(Math.abs(dx), r.vale * dt), 120, 600); }
      v.espera -= dt;
      if (v.gotero <= 0) { v.estado = 'gotero'; v.t = 4; Sonido.efecto('aviso'); }
      else if (v.espera <= 0) { v.estado = 'prepara'; v.t = r.aviso; v.tipo = L.tipoDeTiro(E.t); Sonido.efecto('aviso'); }
    } else if (v.estado === 'prepara' && v.t <= 0) {
      for (const g of L.cubetada(v.tipo, v.x, cabezaVale(), E.f)) E.gotas.push({ x: v.x, y: cabezaVale() - 20, ...g, cerca: false });
      fx.gotas(v.x, cabezaVale() - 20, 8);
      v.estado = 'lanza'; v.t = 0.35; v.espera = r.espera * azar(0.8, 1.2);
      Sonido.efecto('lanza');
    } else if (v.estado === 'gotero') {
      if (Math.hypot(E.f.x - (v.x + v.mira * 74), E.f.y - (cabezaVale() + 8)) < 66) robar();
      else if (v.t <= 0) { v.estado = 'camina'; v.gotero = azar(11, 16); }
    } else if (v.t <= 0) v.estado = 'camina';
  }

  function avanzar(dt) {
    reloj += dt;
    fx.avanzar(dt);
    if (modo === 'inicio') return;
    if (modo !== 'juego') return;
    E.t += dt;
    const r = L.ritmo(E.t), f = E.f;

    // Fideo: el dedo lo mueve; las flechas también
    const x0 = f.x;
    if (teclas.x || teclas.y) { const n = teclas.x && teclas.y ? 0.71 : 1; f.x += teclas.x * 620 * n * dt; f.y += teclas.y * 620 * n * dt; }
    if (dedo && dedo.meta) { const k = 1 - Math.pow(0.0000001, dt); f.x += (dedo.meta.x - f.x) * k; f.y += (dedo.meta.y - f.y) * k; }
    f.x = acotar(f.x, 56, 664); f.y = acotar(f.y, 158, topeAbajo());
    f.vx = M.mezclar(f.vx, (f.x - x0) / dt, 0.25);
    if (Math.abs(f.vx) > 60) f.mira = Math.sign(f.vx);
    f.inv = Math.max(0, f.inv - dt); f.azul = Math.max(0, f.azul - dt); f.feliz = Math.max(0, f.feliz - dt);
    E.iman = Math.max(0, E.iman - dt);
    if (E.combo && (E.comboT -= dt) <= 0) E.combo = 0;

    // lo que baja
    if ((E.hilera -= dt) <= 0) { E.hilera = r.hilera; for (const c of L.hilera(E.t)) E.cosas.push({ tipo: c.tipo, x: c.x, y: -50 + c.dy, vy: r.caida, fase: azar(6) }); }
    if ((E.especial -= dt) <= 0) { E.especial = azar(9, 13); E.cosas.push({ tipo: L.especial(E.vidas), x: azar(90, 630), y: -60, vy: r.caida * 0.9, fase: azar(6), vaiven: true }); }
    for (const c of E.cosas) {
      c.y += c.vy * dt; c.fase += dt * 3;
      if (c.vaiven) c.x = acotar(c.x + Math.cos(c.fase) * 110 * dt, 50, 670);
      const dx = f.x - c.x, dy = f.y - c.y, d = Math.hypot(dx, dy);
      if (E.iman > 0 && d < 330) { c.x += (dx / d) * 760 * dt; c.y += (dy / d) * 760 * dt; }
      if (d < RADIO + 32) tomar(c); else if (c.y > pies() - 60) c.fuera = true;
    }
    E.cosas = E.cosas.filter((c) => !c.fuera);

    avanzarVale(dt, r);
    for (const g of E.gotas) {
      g.vy += L.GRAVEDAD * dt; g.x += g.vx * dt; g.y += g.vy * dt;
      if (!f.inv) {
        const d = Math.hypot(f.x - g.x, f.y - g.y);
        if (d < RADIO + g.r - 8) { g.fuera = true; golpear(g); if (modo !== 'juego') return; }
        else if (!g.cerca && d < RADIO + g.r + 26) { g.cerca = true; g.casi = true; }
        else if (g.casi && d > RADIO + g.r + 40) { g.casi = false; E.puntos += 5; fx.letrero('¡Uy!', f.x, f.y - 50, 32, '#5BC8F5', 0.5); }
      }
      if (g.y > pies() - 10 && g.vy > 0) { g.fuera = true; fx.gotas(g.x, pies() - 14, 6); }
      if (g.x < -60 || g.x > 780) g.fuera = true;
    }
    E.gotas = E.gotas.filter((g) => !g.fuera);
    for (const m of E.manchas) m.t += dt;
    E.manchas = E.manchas.filter((m) => m.t < 2.6);

    // de un lugar al siguiente
    E.cortina = Math.max(0, E.cortina - dt);
    if ((E.lugarT += dt) > L.DURA_LUGAR) {
      E.lugarT = 0; E.lugar = (E.lugar + 1) % L.LUGARES.length;
      if (!E.lugar) E.vuelta++;
      E.puntos += 50; E.cortina = 2.2; E.gotas = []; E.v.estado = 'camina'; E.v.espera = 1.8;
      Sonido.efecto('gana');
    }
  }

  // ───────────── dibujo ─────────────
  function dibujarFideo(ctx, f, s = S_FIDEO, extra) {
    if (f.inv && Math.floor(f.inv * 10) % 2) return;
    const aleteo = Math.sin(reloj * (E && modo === 'juego' && E.v.estado === 'prepara' ? 30 : 20)) * 34 + 8;
    const extras = extra && extra !== 'nada' ? [extra] : [];
    const cara = f.azul > 2.2 ? 'golpe' : f.susto ? 'susto' : 'normal';
    fideoM.dibujar(ctx, f.x, f.y + Math.sin(reloj * 5) * 3, s, { cara, alas: aleteo, sx: f.mira || 1, giro: acotar(f.vx / 40, -16, 16), extras });
    if (f.azul) {
      ctx.save(); ctx.globalAlpha = Math.min(1, f.azul); ctx.fillStyle = '#1c7ed6'; ctx.strokeStyle = '#1864ab'; ctx.lineWidth = 3;
      for (const [x, y, r] of [[-14, 6, 12], [12, 14, 8], [2, -12, 7], [-34, -4, 6]]) { ctx.beginPath(); ctx.arc(f.x + x * f.mira, f.y + y, r, 0, M.TAU); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
  }
  function dibujarVale(ctx) {
    const v = E.v, m = vales[L.LUGARES[E.lugar].vale], y = pies(), ch = cabezaVale();
    const paso = Math.sin(reloj * 9);
    const arriba = { brazoR: [152, 14], brazoL: [-152, -14] };
    ctx.save(); ctx.fillStyle = 'rgba(28,20,16,.18)'; ctx.beginPath(); ctx.ellipse(v.x, y - 2, 120, 16, 0, 0, M.TAU); ctx.fill(); ctx.restore();
    if (v.estado === 'llora') m.dibujar(ctx, v.x, y, S_VALE, { cara: 'llanto', cabeza: Math.sin(reloj * 8) * 5, brazoR: [140, 118], brazoL: [-140, -118] });
    else if (v.estado === 'prepara') { M.ponerObjeto(ctx, obj.bote, v.x, ch - 18 + Math.sin(reloj * 40) * 3, 0.92, 0.12 * v.mira); m.dibujar(ctx, v.x, y, S_VALE, { cara: 'risa', ...arriba, sy: 0.97 }); rotulo(ctx, v.tipo === 'lluvia' ? '¡¡¡' : '¡!', v.x, ch - 150, 74, '#FF4B6E'); }
    else if (v.estado === 'lanza') { M.ponerObjeto(ctx, obj.bote, v.x + v.mira * 24, ch - 30, 0.92, 1.1 * v.mira); m.dibujar(ctx, v.x, y, S_VALE, { cara: 'risa', ...arriba, sy: 1.04 }); }
    else if (v.estado === 'gotero') {
      const s = v.mira;
      m.dibujar(ctx, v.x, y, S_VALE, { cara: 'triste', brazoL: s > 0 ? [-150, 0] : [0, 0], brazoR: s < 0 ? [150, 0] : [0, 0] });
      const gy = ch + 8 + Math.sin(reloj * 6) * 5;
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(reloj * 9); ctx.fillStyle = '#FFCE2E'; ctx.beginPath(); ctx.arc(v.x + s * 74, gy, 56, 0, M.TAU); ctx.fill(); ctx.restore();
      M.ponerObjeto(ctx, obj.gotero, v.x + s * 74, gy, 0.95, 0.15 * s);
      rotulo(ctx, '¡Róbalo!', acotar(v.x + s * 74, 110, 610), gy - 88, 34, '#FFCE2E');
    } else { m.dibujar(ctx, v.x, y, S_VALE, { cara: E.f.y > ch - 160 ? 'sospecha' : 'normal', giro: paso * 1.6, cabeza: acotar((E.f.x - v.x) / 24, -9, 9), brazoR: [18 + paso * 8, 10], brazoL: [-150, -8] }); M.ponerObjeto(ctx, obj.bote, v.x + 72, ch + 24, 0.7, paso * 0.06); }
  }
  function marcador(ctx) {
    const y = 44;
    M.franja(ctx);
    M.cajaRedonda(ctx, 16, y - 30, 196, 60, 18, '#fff', 5);
    rotulo(ctx, String(E.puntos), 116, y + 2, 40, '#1c1410', { ancho: 0 });
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = i < E.vidas ? 1 : 0.28; M.ponerObjeto(ctx, obj.corazon, 256 + i * 54, y + 2, 0.68 + (i < E.vidas && E.vidas === 1 ? Math.sin(reloj * 8) * 0.08 : 0)); ctx.restore(); }
    const mult = L.multiplicador(E.combo);
    if (mult > 1) rotulo(ctx, `×${mult}`, 52, y + 72, 44 + (E.comboT > 2.4 ? 8 : 0), ['', '', '#5BC8F5', '#2FB57E', '#FFCE2E', '#FF4B6E'][mult], { giro: -0.08 });
    if (E.iman) { M.cajaRedonda(ctx, 16, y + 106, 150, 18, 9, '#fff', 4); M.cajaRedonda(ctx, 16, y + 106, Math.max(18, 150 * (E.iman / 7)), 18, 9, '#FFCE2E', 4); M.ponerObjeto(ctx, obj.fideos, 188, y + 112, 0.5); }
  }
  function dibujar() {
    const lugar = E ? L.LUGARES[E.lugar] : L.LUGARES[0];
    const ctx = escena.limpiar();
    ctx.save();
    fx.desplazar(ctx);
    escena.fondo(img[lugar.id], lugar.piso);
    if (modo === 'inicio' || !E) {
      const x = 360 + Math.sin(reloj * 0.9) * 210, r = leer('fideo');
      const { piso, alto } = Juegos.hueco(escena), z = Math.min(0.95, alto / 190);
      if (z > 0.35) dibujarFideo(ctx, { x, y: piso - alto / 2 + Math.sin(reloj * 1.8) * 12, vx: Math.cos(reloj * 0.9) * 300, mira: Math.cos(reloj * 0.9) > 0 ? 1 : -1, inv: 0, azul: 0 }, z, r.puesto);
      ctx.restore();
      return;
    }
    // un velo claro para que lo importante se lea sobre el fondo
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(-20, -20, 760, escena.alto + 40);
    dibujarVale(ctx);
    for (const c of E.cosas) M.ponerObjeto(ctx, obj[c.tipo], c.x, c.y, c.tipo === 'ramo' ? 1.05 : 0.94, Math.sin(c.fase) * 0.16);
    for (const g of E.gotas) {
      if (g.y < 60) { // va a caer del cielo: avisa dónde
        ctx.save(); ctx.fillStyle = '#1c7ed6'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(g.x - 20, 106); ctx.lineTo(g.x + 20, 106); ctx.lineTo(g.x, 136); ctx.closePath(); ctx.fill(); ctx.strokeStyle = M.TINTA; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
        continue;
      }
      const v = Math.hypot(g.vx, g.vy), est = Math.min(0.34, v / 3200);
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(Math.atan2(g.vy, g.vx)); ctx.scale(1 + est, 1 - est); M.ponerObjeto(ctx, obj.gota, 0, 0, g.r / 34); ctx.restore();
    }
    E.f.susto = E.gotas.some((g) => Math.hypot(g.x - E.f.x, g.y - E.f.y) < 170);
    dibujarFideo(ctx, E.f, S_FIDEO, leer('fideo').puesto);
    fx.dibujar(ctx);
    ctx.restore();
    for (const m of E.manchas) { // salpicaduras en la pantalla
      ctx.save(); ctx.globalAlpha = Math.min(0.82, (2.6 - m.t) * 0.8); ctx.fillStyle = '#1c7ed6';
      M.mancha(ctx, m.x, m.y, m.r, 9, m.giro); ctx.fill();
      ctx.fillRect(m.x - 9, m.y, 18, m.r * 0.8 + m.t * 60); ctx.beginPath(); ctx.arc(m.x, m.y + m.r * 0.8 + m.t * 60, 9, 0, M.TAU); ctx.fill(); ctx.restore();
    }
    marcador(ctx);
    if (E.cortina) {
      const k = Math.min(1, E.cortina, (2.2 - E.cortina) * 5);
      ctx.save(); ctx.globalAlpha = k; M.cajaRedonda(ctx, 90, escena.alto * 0.36, 540, 170, 26, '#fff', 7, 7);
      rotulo(ctx, `DÍA ${lugar.dia}${E.vuelta > 1 ? ` · vuelta ${E.vuelta}` : ''}`, 360, escena.alto * 0.36 + 50, 36, '#FF4B6E', { ancho: 0 }); rotulo(ctx, lugar.nombre, 360, escena.alto * 0.36 + 110, 58, '#1c1410', { ancho: 0 }); ctx.restore();
    } else if (E.t < 3) rotulo(ctx, '¡Arrastra a Fideo!', 360, escena.alto * 0.33, 50, '#fff', { alfa: Math.min(1, 3 - E.t) });
  }

  // ───────────── pantallas ─────────────
  function pintarRopero() {
    const { mejor = 0, puesto = 'nada' } = leer('fideo');
    $('record').textContent = mejor;
    const tiene = L.ganados(mejor), falta = L.siguiente(mejor);
    $('ropero').replaceChildren(...L.ROPERO.map((r) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'prenda'; b.disabled = !tiene.includes(r.id);
      b.setAttribute('aria-pressed', String(puesto === r.id));
      b.setAttribute('aria-label', b.disabled ? `${r.nombre}: se gana con ${r.meta} puntos` : r.nombre);
      b.innerHTML = `<span>${b.disabled ? '🔒' : r.icono}</span><small>${b.disabled ? r.meta : r.nombre}</small>`;
      b.onclick = () => { guardar('fideo', { puesto: r.id }); Sonido.despertar(); Sonido.efecto('pio'); pintarRopero(); };
      return b;
    }));
    $('pista-ropero').textContent = falta ? `Llega a ${falta.meta} puntos y gana: ${falta.nombre.toLowerCase()}.` : '¡Fideo ya tiene todo su ropero!';
  }
  let esperando = false; // para que un doble toque no empiece dos partidas
  async function empezar() {
    if (esperando) return;
    esperando = true;
    Sonido.despertar();
    await anuncios.antesDeJugar();
    esperando = false;
    E = partidaNueva(); fx.lista = []; teclas.limpiar(); dedo = null;
    modo = 'juego'; mostrar(null);
    Sonido.efecto('pio'); Sonido.fondoMusical('fideo');
  }
  function terminar() {
    modo = 'fin'; anuncios.terminoPartida(); Sonido.parar(); Sonido.efecto('pierde');
    const antes = leer('fideo').mejor || 0, nuevo = E.puntos > antes;
    const previos = L.ganados(antes);
    if (nuevo) guardar('fideo', { mejor: E.puntos });
    const gano = L.ROPERO.filter((r) => E.puntos >= r.meta && !previos.includes(r.id)).pop();
    if (gano) guardar('fideo', { puesto: gano.id });
    $('fin-titulo').textContent = nuevo && antes ? '¡Nuevo récord!' : '¡Quedó azul!';
    $('fin-puntos').textContent = E.puntos;
    const falta = L.siguiente(Math.max(antes, E.puntos));
    $('fin-dicho').textContent = gano ? `${gano.icono} ¡Fideo se ganó: ${gano.nombre.toLowerCase()}!` : falta ? `Te faltan ${falta.meta - Math.max(antes, E.puntos)} para el siguiente regalo de Fideo.` : elegir(['Valeria todavía se está limpiando las manos.', 'Fideo pide otra ronda… de fideos.']);
    $('boton-revivir').hidden = E.revivio;
    $('boton-revivir').textContent = anuncios.hay() ? 'Ver un anuncio y seguir' : 'Camila lo limpia y sigue';
    const e = Juegos.enlaceCapitulo(22, 'fideo'); $('enlace-historia').href = e.href; $('enlace-historia').textContent = e.texto;
    $('fin-aviso').textContent = '';
    setTimeout(() => { if (modo === 'fin') mostrar('p-fin'); }, 700);
  }
  const alMenu = () => { modo = 'inicio'; E = null; Sonido.parar(); pintarRopero(); mostrar('p-inicio'); };

  $('boton-jugar').onclick = empezar;
  $('boton-otra').onclick = empezar;
  $('boton-menu').onclick = alMenu; $('boton-salir').onclick = alMenu;
  $('boton-revivir').onclick = async () => {
    $('boton-revivir').disabled = true;
    const si = await anuncios.premio();
    $('boton-revivir').disabled = false;
    if (!si || modo !== 'fin') return;
    Object.assign(E, { vidas: 2, revivio: true, gotas: [], manchas: [] }); Object.assign(E.f, { inv: 3, azul: 0 }); E.v.estado = 'camina'; E.v.espera = 2.5; dedo = null;
    modo = 'juego'; mostrar(null); Sonido.fondoMusical('fideo');
  };
  $('boton-compartir').onclick = () => Juegos.compartir(`Hice ${E ? E.puntos : 0} puntos en «Fideo, el espía» 🐦🎨 ¿Me ganas?`, (t) => { $('fin-aviso').textContent = t; });
  Juegos.botonSonido();
  Juegos.ponerPausa({
    puede: () => modo === 'juego',
    pausar: () => { modo = 'pausa'; Sonido.suspender(); mostrar('p-pausa'); },
    seguir: () => { modo = 'juego'; dedo = null; Sonido.seguir(); mostrar(null); },
  });

  // el dedo mueve a Fideo sin taparlo: se mueve lo que se mueve el dedo, no salta a donde tocas
  const lienzo = $('lienzo');
  lienzo.addEventListener('pointerdown', (e) => { if (modo !== 'juego') return; const p = escena.aMundo(e); dedo = { id: e.pointerId, p, meta: { x: E.f.x, y: E.f.y } }; try { lienzo.setPointerCapture(e.pointerId); } catch { /* sin captura */ } });
  lienzo.addEventListener('pointermove', (e) => {
    if (!dedo || dedo.id !== e.pointerId || modo !== 'juego') return;
    const p = escena.aMundo(e);
    dedo.meta = { x: acotar(dedo.meta.x + (p.x - dedo.p.x) * 1.25, 56, 664), y: acotar(dedo.meta.y + (p.y - dedo.p.y) * 1.25, 158, topeAbajo()) };
    dedo.p = p;
  });
  const soltar = (e) => { if (dedo && dedo.id === e.pointerId) dedo = null; };
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);

  (async () => {
    try {
      const e = Math.max(1, escena.k * 1.05);
      const caras = Promise.all([M.Muneco.crear('fideo', 0.95 * e), M.Muneco.crear('valeria', S_VALE * e), M.Muneco.crear('valeria-boda', S_VALE * e)]);
      const fondos = Promise.all(L.LUGARES.map(async (l) => { img[l.id] = await M.cargarImagen(`../comun/img/${l.id}.webp`); }));
      [[fideoM, vales.valeria, vales['valeria-boda']], , obj] = await Promise.all([caras, fondos, M.crearObjetos(Objetos.OBJETOS, 1.1 * e), Juegos.letras()]);
      pintarRopero();
      $('cargando').hidden = true;
      M.crearCiclo(avanzar, dibujar).iniciar();
      window.__listo = true;
    } catch (err) {
      $('cargando').textContent = 'No cargó. Vuelve a abrir la página.';
      console.error(err);
    }
  })();
  // para las pruebas automáticas
  window.__juego = { get E() { return E; }, get modo() { return modo; }, avanzar, dibujar, empezar, escena, L };
})();
