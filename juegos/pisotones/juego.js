// juego.js — "Cero pisotones": salsa con Camila y Mateo. El reloj del juego es el de la canción, así el paso cae donde suena.
(function () {
  'use strict';
  const { $, leer, guardar, mostrar } = Juegos;
  const M = Motor, L = LogicaPisotones;
  const { acotar, rotulo } = M;
  const anuncios = Juegos.crearAnuncios('pisotones');
  const escena = new M.Escenario($('lienzo'));
  const fx = new M.Efectos();
  const S = 0.43; // tamaño de los bailarines
  const CARRIL = { izq: 86, der: 634 }, COLOR = { izq: '#FF8FAB', der: '#63E6BE', vuelta: '#FFCE2E' };
  const muneco = new Map();
  let img = {}, obj = {}, fideo;
  let E = null, modo = 'inicio', reloj = 0, cargando = false;

  const metaY = () => escena.alto - 120;
  const piesY = () => escena.alto - 236;
  const pedirMuneco = (id) => { if (!muneco.has(id)) muneco.set(id, M.Muneco.crear(id, S * Math.max(1, escena.k * 1.05))); return muneco.get(id); };

  // ───────────── el reloj de la canción ─────────────
  // Sigue al reloj del audio (menos lo que tarda en salir por la bocina); entre lecturas avanza parejo para que no brinque.
  function ponerHora(dt) {
    E.hora += dt;
    if (E.t0 === null) return;
    const r = Sonido.reloj;
    if (r === null) return;
    const real = r - E.t0 - Sonido.atraso, dif = real - E.hora;
    E.hora += Math.abs(dif) > 0.08 ? dif : dif * 0.12;
  }

  async function empezar(cancion) {
    if (cargando) return;
    cargando = true;
    Sonido.despertar();
    await anuncios.antesDeJugar();
    $('cargando').textContent = 'Afinando los instrumentos…'; $('cargando').hidden = false;
    const [{ comp, bufer }, camila, mateo] = await Promise.all([Sonido.preparar(`baile-${cancion.id}`, cancion), pedirMuneco(cancion.camila), pedirMuneco(cancion.mateo)]);
    $('cargando').hidden = true;
    cargando = false;
    fx.lista = [];
    const pasos = L.armarPasos(cancion);
    E = {
      c: cancion, comp, bufer, camila, mateo, pasos, hora: -0.9, t0: null, pisotones: 0, racha: 0, mejorRacha: 0, puntos: 0, perfectos: 0, bienes: 0, revivio: false,
      baile: { lado: 1, t: 9, vuelta: 9, ay: 9, brinco: 9, feliz: 0 }, golpe: { izq: 9, der: 9 }, juicio: null, pulso: -1,
    };
    E.t0 = Sonido.tocar(bufer, { en: 0.9, volumen: 0.8 });
    modo = 'juego'; mostrar(null);
  }

  // ───────────── reglas ─────────────
  function tocar(lado) {
    if (modo !== 'juego' || !E) return;
    E.golpe[lado] = 0;
    const j = L.juzgar(E.pasos, E.hora, lado);
    if (!j) { Sonido.efecto('paso'); return; }
    const { paso, tipo } = j;
    paso.hecho = tipo;
    E.racha++; E.mejorRacha = Math.max(E.mejorRacha, E.racha);
    E.puntos += Math.round(L.puntosDe(tipo, E.racha));
    E[tipo === 'perfecto' ? 'perfectos' : 'bienes']++;
    const x = paso.lado === 'vuelta' ? 360 : CARRIL[lado];
    if (paso.lado === 'vuelta') { E.baile.vuelta = 0; fx.chispas(360, piesY() - 260, '#FFCE2E', 16, 420); Sonido.efecto('premio'); }
    else { E.baile.lado = lado === 'izq' ? -1 : 1; E.baile.t = 0; fx.chispas(x, metaY(), COLOR[lado], tipo === 'perfecto' ? 10 : 5); }
    E.juicio = { texto: paso.lado === 'vuelta' ? '¡VUELTA!' : tipo === 'perfecto' ? '¡Perfecto!' : '¡Bien!', color: tipo === 'perfecto' ? '#FFCE2E' : '#fff', t: 0 };
    if (E.racha % 15 === 0) { fx.letrero(`¡${E.racha} seguidos!`, 360, 330, 56, '#FF8FAB', 1.1); fx.corazones(360, piesY() - 330, 7); }
  }
  function pisoton(paso) {
    paso.hecho = 'mal';
    E.pisotones++; E.racha = 0; E.baile.ay = 0; E.baile.brinco = 0;
    fx.sacudir(9);
    fx.letrero(E.c.botas ? '¡CLONK!' : '¡AY!', 372, piesY() - 30, 66, '#FF4B6E', 0.8);
    Sonido.efecto(E.c.botas ? 'clonk' : 'splash');
    E.juicio = { texto: '¡Pisotón!', color: '#FF4B6E', t: 0 };
    if (E.pisotones >= L.TOPE) terminar(false);
  }

  function avanzar(dt) {
    reloj += dt;
    fx.avanzar(dt);
    if (modo !== 'juego') return;
    ponerHora(dt);
    const b = E.baile;
    for (const k of ['t', 'vuelta', 'ay', 'brinco']) b[k] += dt;
    E.golpe.izq += dt; E.golpe.der += dt;
    if (E.juicio) E.juicio.t += dt;
    for (const p of E.pasos) {
      if (p.t > E.hora) break;
      if (!p.hecho && E.hora - p.t > L.BIEN) { pisoton(p); if (modo !== 'juego') return; }
    }
    if (E.hora > E.comp.dura + 0.6) terminar(true);
  }

  // ───────────── dibujo ─────────────
  function dibujarPareja(ctx) {
    const b = E.baile, negra = 60 / E.c.bpm;
    const fase = (E.hora / negra) * Math.PI; // un balanceo por tiempo
    const paso = Math.max(0, 1 - b.t / 0.28), lado = b.lado;
    const ay = b.ay < 0.6, brinco = b.brinco < 0.4 ? Math.sin((b.brinco / 0.4) * Math.PI) * 46 : 0;
    const pulso = Math.abs(Math.cos(fase)) * 7;
    const meneo = Math.sin(fase) * 2.2 + lado * paso * 4.5;
    const y = piesY(), corre = lado * M.suave(paso) * 16;
    ctx.save(); ctx.fillStyle = 'rgba(28,20,16,.2)'; for (const x of [262, 470]) { ctx.beginPath(); ctx.ellipse(x + corre, y + 2, 92, 15, 0, 0, M.TAU); ctx.fill(); } ctx.restore();
    const girando = b.vuelta < 0.62, k = b.vuelta / 0.62;
    const seguido = E.racha >= 6;
    // Mateo
    E.mateo.dibujar(ctx, 470 + corre, y - brinco - (girando ? 0 : pulso), S, {
      cara: ay ? 'dolor' : girando || seguido ? 'feliz' : 'normal', giro: ay ? Math.sin(reloj * 50) * 3 : -meneo * 0.8, cabeza: -meneo,
      brazoR: girando ? [152, 6] : [30 + pulso, 14], brazoL: ay ? [-150, 0] : [-22 - Math.abs(Math.sin(fase)) * 24, -20 - paso * 40],
    });
    // Camila
    E.camila.dibujar(ctx, 262 + corre, y - pulso, S, {
      cara: ay ? 'susto' : girando || seguido ? 'feliz' : 'normal', giro: meneo, cabeza: meneo * 0.8, sx: girando ? Math.cos(M.suave(k) * M.TAU) || 0.02 : 1,
      brazoL: girando ? [-152, -6] : [-34 - pulso, -16], brazoR: [20 + Math.abs(Math.cos(fase)) * 24, 22 + paso * 44],
    });
  }
  function dibujarCarriles(ctx) {
    const my = metaY(), arriba = 96;
    for (const lado of ['izq', 'der']) {
      const x = CARRIL[lado], g = Math.max(0, 1 - E.golpe[lado] / 0.18);
      ctx.save();
      ctx.fillStyle = `rgba(28,20,16,${0.36 + g * 0.16})`; ctx.fillRect(x - 74, arriba, 148, escena.alto - arriba);
      ctx.fillStyle = COLOR[lado]; ctx.globalAlpha = 0.24 + g * 0.3; ctx.fillRect(x - 74, arriba, 148, escena.alto - arriba);
      ctx.restore();
      ctx.save(); ctx.translate(x, my); ctx.scale(1 - g * 0.08, 1 - g * 0.08);
      ctx.beginPath(); ctx.arc(0, 0, 66, 0, M.TAU); ctx.fillStyle = g ? COLOR[lado] : 'rgba(255,255,255,.28)'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = M.TINTA; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = COLOR[lado]; ctx.stroke();
      ctx.globalAlpha = 0.45; M.ponerObjeto(ctx, obj.huella, 0, 0, 0.62, 0, lado === 'izq' ? 1 : -1);
      ctx.restore();
    }
    const vuelo = E.c.vuelo;
    for (let i = E.pasos.length - 1; i >= 0; i--) {
      const p = E.pasos[i], falta = p.t - E.hora;
      if (p.hecho === 'mal' || falta > vuelo || falta < -0.3 || p.hecho) continue;
      const y = M.mezclar(my, arriba - 30, falta / vuelo);
      if (y < arriba - 60) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(-50, arriba, 820, escena.alto); ctx.clip();
      if (p.lado === 'vuelta') {
        ctx.strokeStyle = M.TINTA; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(CARRIL.izq, y); ctx.lineTo(CARRIL.der, y); ctx.stroke(); ctx.strokeStyle = COLOR.vuelta; ctx.lineWidth = 15; ctx.stroke();
        for (const x of [CARRIL.izq, CARRIL.der]) { ctx.save(); ctx.translate(x, y); ctx.rotate(reloj * 2); M.estrella(ctx, 60, 5, 0.5); ctx.fillStyle = COLOR.vuelta; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = M.TINTA; ctx.stroke(); ctx.restore(); }
      } else {
        const x = CARRIL[p.lado];
        ctx.beginPath(); ctx.arc(x, y, 56, 0, M.TAU); ctx.fillStyle = COLOR[p.lado]; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = M.TINTA; ctx.stroke();
        M.ponerObjeto(ctx, obj.huella, x, y, 0.56, 0, p.lado === 'izq' ? 1 : -1);
      }
      ctx.restore();
    }
  }
  // 1 2 3 · 5 6 7: la cuenta de la salsa, encendida al ritmo
  function dibujarCuenta(ctx) {
    const negra = 60 / E.c.bpm, n = Math.floor(E.hora / negra + 0.04), en = ((n % 8) + 8) % 8, frac = E.hora / negra + 0.04 - n;
    const y = 214;
    M.cajaRedonda(ctx, 180, y - 32, 360, 64, 22, '#fff', 5, 4);
    [1, 2, 3, 4, 5, 6, 7, 8].forEach((c, i) => {
      const x = 206 + i * 44, descanso = c === 4 || c === 8, es = i === en && E.hora > 0;
      if (descanso) { ctx.beginPath(); ctx.arc(x, y, 5, 0, M.TAU); ctx.fillStyle = '#b9ac9b'; ctx.fill(); } else rotulo(ctx, String(c), x, y + 2, es ? 44 - frac * 10 : 30, es ? '#FF4B6E' : '#1c1410', { ancho: 0 });
    });
  }
  function dibujarMarcador(ctx) {
    M.franja(ctx);
    M.cajaRedonda(ctx, 14, 16, 292, 60, 16, '#FFF8E1', 5);
    M.ponerObjeto(ctx, obj.huella, 46, 45, 0.27, -0.2); M.ponerObjeto(ctx, obj.huella, 68, 47, 0.27, 0.15, -1);
    rotulo(ctx, 'PISOTONES', 90, 48, 27, '#1c1410', { ancho: 0, alinear: 'left' });
    rotulo(ctx, String(E.pisotones), 278, 48, E.baile.ay < 0.3 ? 46 : 36, E.pisotones ? '#E03131' : '#2FB57E', { ancho: 0 });
    rotulo(ctx, String(E.puntos), 424, 47, 36, '#1c1410', { ancho: 0 });
    const k = acotar(E.hora / E.comp.dura, 0, 1);
    ctx.fillStyle = '#1c1410'; ctx.fillRect(-60, 96, 840, 12); ctx.fillStyle = '#FF4B6E'; ctx.fillRect(-60, 96, 840 * k, 8);
    if (E.racha > 4) rotulo(ctx, `${E.racha}`, 360, 292, 58, '#fff', { giro: -0.04 });
    if (E.racha > 4) rotulo(ctx, 'seguidos', 360, 336, 26, '#fff');
  }
  function dibujar() {
    const ctx = escena.limpiar();
    if (!E) {
      escena.fondo(img.academia, 0.7);
      const f = Math.sin(reloj * 6);
      const c = muneco.get('camila-uniforme').listo, m = muneco.get('mateo-botas').listo;
      const { piso, alto } = Juegos.hueco(escena), s = Math.min(0.24, (alto + 14) / 1080);
      if (c && m && alto > 100) { c.dibujar(ctx, 360 - s * 380, piso + 10, s, { cara: 'feliz', giro: f * 4, brazoL: [-34, -16], brazoR: [150, 20] }); m.dibujar(ctx, 360 + s * 300, piso + 10, s, { cara: 'feliz', giro: -f * 4, brazoR: [30, 14], brazoL: [-150, -20] }); }
      return;
    }
    ctx.save();
    fx.desplazar(ctx);
    // el piso del dibujo queda a la altura de los pies
    escena.fondo(img[E.c.fondo], 1);
    ctx.fillStyle = 'rgba(28,20,16,.12)'; ctx.fillRect(-20, 0, 760, escena.alto + 20);
    dibujarPareja(ctx);
    dibujarCarriles(ctx);
    fx.dibujar(ctx);
    ctx.restore();
    dibujarMarcador(ctx);
    dibujarCuenta(ctx);
    if (E.juicio && E.juicio.t < 0.5) rotulo(ctx, E.juicio.texto, 360, escena.alto - 150 - E.juicio.t * 40, 52, E.juicio.color, { alfa: 1 - E.juicio.t * 1.6 });
    const antes = E.pasos[0].t - E.hora;
    if (antes > 0.9) { rotulo(ctx, E.c.lugar, 360, escena.alto * 0.42, 74, '#FFCE2E'); rotulo(ctx, 'Escucha el 1, 2, 3…', 360, escena.alto * 0.42 + 70, 38, '#fff'); }
    fideo.dibujar(ctx, 360 + Math.sin(E.hora * 1.4) * 70, 400 + Math.sin(E.hora * 2.6) * 14, 0.36, { alas: Math.sin(reloj * 20) * 32 + 8, sx: Math.cos(E.hora * 1.4) > 0 ? 1 : -1, cara: E.baile.ay < 0.6 ? 'susto' : 'normal' });
  }

  // ───────────── pantallas ─────────────
  const abierta = (i) => i === 0 || Boolean((leer('pisotones')[L.CANCIONES[i - 1].id] || {}).estrellas);
  function pintarCanciones() {
    const datos = leer('pisotones');
    $('canciones').replaceChildren(...L.CANCIONES.map((c, i) => {
      const d = datos[c.id] || {}, b = document.createElement('button');
      b.type = 'button'; b.className = 'opcion'; b.disabled = !abierta(i);
      const nota = b.disabled ? '🔒' : d.estrellas ? '⭐'.repeat(d.estrellas) : '▶';
      b.innerHTML = `<b></b><span class="nota">${nota}</span><small></small>`;
      b.querySelector('b').textContent = c.nombre;
      b.querySelector('small').textContent = b.disabled ? '' : d.estrellas ? `Día ${c.dia} · tu mejor: ${d.pisotones} ${d.pisotones === 1 ? 'pisotón' : 'pisotones'}` : `Día ${c.dia} · ${c.lugar}`;
      b.setAttribute('aria-label', b.disabled ? `${c.nombre}. Baila completa «${L.CANCIONES[i - 1].nombre}» para abrirla` : `${c.nombre}. ${b.querySelector('small').textContent}`);
      b.onclick = () => empezar(c);
      return b;
    }));
  }
  function terminar(completa) {
    modo = 'fin'; anuncios.terminoPartida();
    const { c } = E, i = L.CANCIONES.indexOf(c);
    if (completa) { Sonido.efecto('gana'); fx.confeti(720); } else { Sonido.parar(); Sonido.efecto('pierde'); }
    const n = E.pisotones, est = completa ? L.estrellasPor(n) : 0;
    if (completa) {
      const d = leer('pisotones')[c.id] || {};
      const mejora = !d.estrellas || n < d.pisotones || (n === d.pisotones && E.puntos > (d.puntos || 0));
      if (mejora) guardar('pisotones', { [c.id]: { estrellas: Math.max(est, d.estrellas || 0), pisotones: n, puntos: E.puntos } });
    }
    $('fin-titulo').textContent = !completa ? '¡Diez pisotones!' : n === 0 ? '¡Cero pisotones!' : n <= 3 ? '¡Casi, casi!' : 'Pobres pies…';
    $('fin-estrellas').textContent = completa ? '⭐'.repeat(est) + '☆'.repeat(3 - est) : '🧊';
    $('fin-dicho').textContent = !completa ? 'Mateo se fue por hielo. «Estoy bien… creo.»' : n === 0 ? (c.id === 'boda' ? 'Mateo: «Bailaste toda la canción… y sigo caminando.»' : 'Mateo: «¿Ya puedo dejar de cerrar los ojos?»') : `${n} ${n === 1 ? 'pisotón' : 'pisotones'}. Mateo sonríe… y cojea.`;
    $('fin-detalle').textContent = `${E.puntos} puntos · ${E.perfectos} perfectos · mejor racha: ${E.mejorRacha}`;
    $('boton-revivir').hidden = completa || E.revivio;
    $('boton-revivir').textContent = anuncios.hay() ? 'Ver un anuncio y seguir' : 'Ponerle hielo y seguir';
    const sig = L.CANCIONES[i + 1];
    $('boton-siguiente').hidden = !(completa && sig);
    if (sig) $('boton-siguiente').textContent = `Siguiente: ${sig.nombre}`;
    $('boton-otra').classList.toggle('boton-claro', Boolean(completa && sig));
    const e = Juegos.enlaceCapitulo(c.cap, 'pisotones'); $('enlace-historia').href = e.href; $('enlace-historia').textContent = e.texto;
    $('fin-aviso').textContent = '';
    setTimeout(() => { if (modo === 'fin') { mostrar('p-fin'); pintarCanciones(); } }, completa ? 1500 : 800);
  }
  const alMenu = () => { modo = 'inicio'; E = null; Sonido.parar(); Sonido.seguir(); pintarCanciones(); mostrar('p-inicio'); };

  $('boton-otra').onclick = () => empezar(E.c);
  $('boton-siguiente').onclick = () => empezar(L.CANCIONES[L.CANCIONES.indexOf(E.c) + 1]);
  $('boton-reiniciar').onclick = () => { Sonido.seguir(); empezar(E.c); };
  $('boton-menu').onclick = alMenu; $('boton-salir').onclick = alMenu;
  $('boton-revivir').onclick = async () => {
    $('boton-revivir').disabled = true;
    const si = await anuncios.premio();
    $('boton-revivir').disabled = false;
    if (!si || modo !== 'fin') return;
    // sigue desde el compás en que iba, con cinco pisotones menos y un momentito para prepararse
    const desde = Math.max(0, Math.floor(E.hora / E.comp.compas) * E.comp.compas);
    E.pisotones = 5; E.revivio = true;
    for (const p of E.pasos) if (p.t < desde + 0.4) p.hecho = p.hecho || 'mal'; else p.hecho = null;
    E.hora = desde - 1;
    const t0 = Sonido.tocar(E.bufer, { en: 1, desde, volumen: 0.8 });
    E.t0 = t0 === null ? null : t0 - desde;
    modo = 'juego'; mostrar(null);
  };
  $('boton-compartir').onclick = () => Juegos.compartir(E.pisotones ? `Bailé «${E.c.nombre}» con ${E.pisotones} pisotones 👣 ¿Tú puedes con cero?` : `¡CERO pisotones bailando «${E.c.nombre}»! 💃👣 ¿Tú puedes?`, (t) => { $('fin-aviso').textContent = t; });
  Juegos.botonSonido();
  Juegos.ponerPausa({ puede: () => modo === 'juego', pausar: () => { modo = 'pausa'; Sonido.suspender(); mostrar('p-pausa'); }, seguir: () => { modo = 'juego'; Sonido.seguir(); mostrar(null); } });

  $('lienzo').addEventListener('pointerdown', (e) => { if (modo === 'juego') { e.preventDefault(); tocar(escena.aMundo(e).x < 360 ? 'izq' : 'der'); } });
  window.addEventListener('keydown', (e) => {
    if (e.repeat || modo !== 'juego') return;
    if (['ArrowLeft', 'a', 'A', 'f', 'F'].includes(e.key)) { tocar('izq'); e.preventDefault(); } else if (['ArrowRight', 'd', 'D', 'j', 'J'].includes(e.key)) { tocar('der'); e.preventDefault(); } else if (e.key === ' ') { tocar('izq'); e.preventDefault(); }
  });

  (async () => {
    try {
      const listos = Promise.all(['camila-uniforme', 'mateo-botas'].map(async (id) => { const p = pedirMuneco(id); p.listo = await p; }));
      [fideo, obj] = await Promise.all([
        M.Muneco.crear('fideo', 0.36 * Math.max(1, escena.k * 1.05)), M.crearObjetos({ huella: Objetos.OBJETOS.huella }, Math.max(1, escena.k)), listos, Juegos.letras(),
        ...L.CANCIONES.map(async (c) => { img[c.fondo] = await M.cargarImagen(`../comun/img/${c.fondo}.webp`); }),
      ]);
      pintarCanciones();
      $('cargando').hidden = true;
      M.crearCiclo(avanzar, dibujar).iniciar();
      window.__listo = true;
    } catch (err) { $('cargando').textContent = 'No cargó. Vuelve a abrir la página.'; console.error(err); }
  })();
  window.__juego = { get E() { return E; }, get modo() { return modo; }, avanzar, dibujar, empezar, tocar, escena, L };
})();
