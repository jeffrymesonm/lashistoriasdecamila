// base.js — lo que comparten las páginas de los juegos: partida guardada, enlaces a la historia, anuncios, pantallas y botones.
(function (global) {
  'use strict';
  const CLAVE = 'juegos-camila:v1';
  const RAIZ = '../../'; // cada juego vive en juegos/<id>/
  const INSTAGRAM = 'https://instagram.com/camiglowup1';
  const $ = (id) => document.getElementById(id);

  // ───────────── partida guardada (nunca lanza: hay navegadores que no dejan guardar) ─────────────
  let datos = {};
  try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d && typeof d === 'object' && !Array.isArray(d)) datos = d; } catch { /* partida nueva */ }
  const leer = (juego) => (datos[juego] && typeof datos[juego] === 'object' ? datos[juego] : {});
  function guardar(juego, cambios) {
    datos = { ...datos, [juego]: { ...leer(juego), ...cambios } };
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* sin guardar */ }
    return datos[juego];
  }

  // ───────────── enlaces a la historia ─────────────
  // Solo enlaza capítulos que ya están publicados (los que dice contenido.js); si no, manda al lector.
  function enlaceCapitulo(num, juego) {
    const caps = (global.CONTENIDO && global.CONTENIDO.capitulos) || [];
    const cap = caps.find((c) => c.num === num);
    const base = `${RAIZ}capitulos/leer.html?utm_source=${juego}`;
    return cap ? { href: `${base}#${cap.carpeta}/1`, texto: `Lee el capítulo ${num}: ${cap.titulo}` } : { href: base, texto: 'Lee la historia' };
  }

  // ───────────── anuncios: el mismo enganche del juego del glow-up ─────────────
  // Mientras Google no esté conectado no se ve ninguno y los premios se dan gratis.
  function crearAnuncios(juego) {
    const local = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);
    const config = { ANUNCIOS_SIMULADOS: local && new URLSearchParams(location.search).has('anuncios-simulados'), ANUNCIO_TIMEOUT_MS: 8000, ANUNCIO_MAX_MS: 90000, ANUNCIO_ESPERA_LISTO_MS: 1500, ANUNCIO_SIMULADO_MS: 2000 };
    const google = typeof global.adBreak === 'function' ? { adBreak: (p) => global.adBreak({ ...p, name: `${juego}-${p.type}` }), adConfig: global.adConfig } : null;
    const mostrarSimulado = (tipo) => new Promise((ok) => {
      const capa = document.createElement('div');
      capa.className = 'capa capa-anuncio'; capa.textContent = `Anuncio de prueba (${tipo})`;
      document.body.append(capa);
      setTimeout(() => { capa.remove(); ok('visto'); }, config.ANUNCIO_SIMULADO_MS);
    });
    const a = global.Juego && global.Juego.anuncios ? global.Juego.anuncios.crearAnuncios({ config, google, mostrarSimulado }) : null;
    const callado = async (pedir) => { // el juego no suena encima de un anuncio
      if (!a || !a.hayAnuncios()) return pedir ? pedir() : undefined;
      Sonido.suspender();
      try { return await pedir(); } finally { Sonido.seguir(); }
    };
    let debe = false; // se terminó una partida (ganada o perdida): antes de la siguiente toca un corte
    return {
      terminoPartida: () => { debe = true; },
      // Va al empezar una partida, por el botón que sea: Otra vez, Siguiente o el menú. Reiniciar desde la pausa no cuenta.
      antesDeJugar: async () => { if (!debe) return; debe = false; if (a) await callado(() => a.mostrarFin()); },
      // true = se ganó el premio. Si no hay anuncio disponible, el premio se da igual.
      premio: async () => {
        const si = a ? (await callado(() => a.pedirPremio())) !== 'cancelado' : true;
        if (si) debe = false; // ya vio uno por gusto: Google no deja poner otro enseguida
        return si;
      },
      hay: () => Boolean(a && a.hayAnuncios()),
    };
  }

  // ───────────── pantallas y botones comunes ─────────────
  function mostrar(id) { // id de la pantalla o null (jugando)
    document.querySelectorAll('.pantalla').forEach((p) => { p.hidden = p.id !== id; });
    document.body.classList.toggle('jugando', !id);
    if (id) { const b = document.querySelector(`#${id} [data-foco]`); if (b) b.focus({ preventScroll: true }); }
  }
  function botonSonido() {
    const b = $('boton-sonido');
    const pintar = () => { b.textContent = Sonido.encendido ? '🔊' : '🔇'; b.setAttribute('aria-label', Sonido.encendido ? 'Quitar el sonido' : 'Poner el sonido'); b.setAttribute('aria-pressed', String(!Sonido.encendido)); };
    Sonido.encender(leer('general').sonido !== false);
    pintar();
    b.addEventListener('click', () => { Sonido.despertar(); Sonido.encender(!Sonido.encendido); guardar('general', { sonido: Sonido.encendido }); pintar(); });
  }
  async function compartir(texto, aviso) {
    const url = location.protocol.startsWith('http') ? location.href.split(/[?#]/)[0] : 'https://lashistoriasdecamila.com/juegos/';
    try {
      if (navigator.share) { await navigator.share({ text: texto, url }); return; }
      await navigator.clipboard.writeText(`${texto} ${url}`);
      aviso('¡Copiado! Pégalo donde quieras.');
    } catch (e) { if (!e || e.name !== 'AbortError') aviso('No se pudo compartir desde aquí.'); }
  }
  // Pausa: al tocar el botón, con la tecla P o Escape, o al salir de la pestaña.
  function ponerPausa({ puede, pausar, seguir }) {
    $('boton-pausa').addEventListener('click', () => puede() && pausar());
    $('boton-seguir').addEventListener('click', seguir);
    document.addEventListener('visibilitychange', () => { if (document.hidden && puede()) pausar(); });
    const acostado = global.matchMedia('(orientation: landscape) and (max-height: 480px)'); // el teléfono de lado: se pide girarlo
    if (acostado.addEventListener) acostado.addEventListener('change', () => { if (acostado.matches && puede()) pausar(); });
    global.addEventListener('keydown', (e) => { if (e.key !== 'Escape' && e.key !== 'p' && e.key !== 'P') return; if (puede()) pausar(); else if (!$('p-pausa').hidden) seguir(); });
  }
  // El espacio entre el título y la tarjeta de inicio (en el mundo del lienzo): ahí van los personajes de la portada.
  function hueco(escena) {
    const l = $('lienzo').getBoundingClientRect().top, mundo = (y) => ((y - l) * escena.dpr - escena.oy) / escena.k;
    const arriba = mundo(document.querySelector('#p-inicio .titulo').getBoundingClientRect().bottom), piso = mundo(document.querySelector('#p-inicio .tarjeta').getBoundingClientRect().top);
    return { piso, alto: piso - arriba };
  }
  const letras = () => (document.fonts ? Promise.race([Promise.all([document.fonts.load('40px "Bagel Fat One"', '¡Añ0'), document.fonts.load('900 30px "Zen Maru Gothic"', '¡Añ0')]).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve());

  global.Juegos = { $, RAIZ, INSTAGRAM, CLAVE, leer, guardar, enlaceCapitulo, crearAnuncios, mostrar, botonSonido, compartir, ponerPausa, hueco, letras };
})(globalThis);
