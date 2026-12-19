// juego.js — conecta la interfaz con el estado, el catálogo del personaje activo y el dibujador.
(function (global) {
  'use strict';
  const J = global.Juego;
  let cat = J.catalogo; // el personaje activo (Camila hasta que se escoge otro)
  const E = J.estado;
  const G = J.guardado;
  const P = J.personajes;
  const C = J.compartir;
  const config = J.config;
  const A = J.anuncios;
  const nombreColor = J.colores.nombreColor;

  const NOMBRES_RANURA = { pelo: 'Pelo', ropa: 'Ropa', zapatos: 'Zapatos', unas: 'Uñas', lentes: 'Armazón', ojos: 'Ojos', cara: 'Cara', extras: 'Extras' };
  const colorCss = (c) => (c === 'natural' ? '#F6CDB4' : c); // "natural" = uña sin esmalte

  const $ = (id) => document.getElementById(id);
  let porId;
  let ranuras;
  const indexar = () => {
    porId = new Map(cat.piezas.map((p) => [p.id, p]));
    ranuras = new Map(cat.ranuras.map((r) => [r.id, r]));
  };
  indexar();
  const esMultiple = (r) => Array.isArray(r.original);

  // En algunos navegadores (apps, modo privado) tocar localStorage lanza un error: el juego sigue sin guardar.
  function obtenerAlmacen() {
    try {
      if (global.localStorage) return global.localStorage;
    } catch {
      /* acceso bloqueado */
    }
    return { getItem: () => null, setItem: () => { throw new Error('sin almacenamiento'); } };
  }

  const almacen = obtenerAlmacen();
  let partida = G.cargarPartida(almacen, P.PERSONAJES.map((p) => p.id));
  let actual = G.lookDe(partida, cat);
  let pestanaActiva = cat.pestanas[0].id;
  let enfoque = null; // id de la pieza cuyo color se está eligiendo

  const estaElegida = (p) => (esMultiple(ranuras.get(p.ranura)) ? Object.hasOwn(actual.extras, p.id) : actual.piezas[p.ranura].id === p.id);
  const colorActual = (p) => {
    if (!estaElegida(p)) return null;
    return esMultiple(ranuras.get(p.ranura)) ? actual.extras[p.id] : actual.piezas[p.ranura].color;
  };

  // Pieza elegida de la pestaña que tiene una paleta para escoger color.
  function enfoqueInicial(pestana) {
    for (const rid of pestana.ranuras) {
      const r = ranuras.get(rid);
      if (esMultiple(r)) {
        const activo = Object.keys(actual.extras).find((id) => porId.get(id).colores);
        if (activo) return activo;
      } else {
        const p = porId.get(actual.piezas[rid].id);
        if (p.colores && p.colores.length > 1) return p.id;
      }
    }
    return null;
  }

  // La pieza se ve puesta sobre el look actual, con su color (el de la ranura si existe en su paleta).
  function estadoPrevio(p, r) {
    let color = null;
    if (p.colores) {
      const deLaRanura = esMultiple(r) ? actual.extras[p.id] : actual.piezas[r.id].color;
      color = p.colores.includes(deLaRanura) ? deLaRanura : p.colores[0];
    }
    if (esMultiple(r)) return { ...actual, extras: { ...actual.extras, [p.id]: color } };
    return { ...actual, piezas: { ...actual.piezas, [r.id]: { id: p.id, color } } };
  }

  const dibujo = (estado) => J.renderizarPersonaje(cat, estado, { glow: E.glow(cat, estado) });

  function miniatura(p, r) {
    return dibujo(estadoPrevio(p, r))
      .replace(`viewBox="${cat.viewBox}"`, `viewBox="${r.recorte}"`)
      .replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"');
  }

  function renderEscenario() {
    $('escenario').innerHTML = dibujo(actual);
  }

  // La barra crece desde el centro: a la derecha con glow-up, a la izquierda con glow-down.
  function renderGlow() {
    const n = E.glow(cat, actual);
    const lado = n < 0 ? 'Glow-down' : 'Glow-up';
    $('rotulo-glow').textContent = lado.toUpperCase();
    $('texto-glow').textContent = `${Math.abs(n)}%`;
    $('barra-glow').setAttribute('aria-valuenow', String(n));
    $('barra-glow').setAttribute('aria-valuetext', `${lado} ${Math.abs(n)} %`);
    $('barra-glow').dataset.lado = n < 0 ? 'abajo' : 'arriba';
    $('relleno-glow').style.width = `${Math.abs(n) / 2}%`;
  }

  function tituloFinal(n) {
    if (n > 0) return `¡Glow-up al ${n} %!`;
    if (n < 0) return `¡Glow-down al ${-n} %!`;
    return '¡Tal cual!';
  }

  function renderPestanas() {
    const nav = $('pestanas');
    nav.setAttribute('role', 'tablist');
    nav.innerHTML = cat.pestanas
      .map((t) => `<button type="button" role="tab" data-pestana="${t.id}" aria-selected="${t.id === pestanaActiva}">${t.nombre}</button>`)
      .join('');
  }

  function botonPieza(p, r) {
    const bloqueada = E.estaBloqueada(cat, actual, p.id);
    const nombre = bloqueada ? `${p.nombre} (bloqueada)` : p.nombre;
    const candado = bloqueada ? '<span class="candado" aria-hidden="true">🔒</span>' : '';
    return `<button type="button" class="pieza${bloqueada ? ' bloqueada' : ''}" data-pieza="${p.id}" aria-pressed="${estaElegida(p)}" aria-label="${nombre}" title="${nombre}">${miniatura(p, r)}${candado}</button>`;
  }

  function renderPiezas(pestana) {
    const variasRanuras = pestana.ranuras.length > 1;
    $('piezas').innerHTML = pestana.ranuras
      .map((rid) => {
        const r = ranuras.get(rid);
        const botones = J.piezasDe(cat, rid)
          .map((p) => botonPieza(p, r))
          .join('');
        const rotulo = variasRanuras ? `<span class="grupo-rotulo">${NOMBRES_RANURA[rid]}</span>` : '';
        return `<div class="grupo" data-ranura="${rid}">${rotulo}<div class="fila">${botones}</div></div>`;
      })
      .join('');
  }

  function renderColores() {
    const p = enfoque && porId.get(enfoque);
    if (!p || !p.colores) {
      $('colores').innerHTML = '';
      return;
    }
    const elegido = colorActual(p);
    $('colores').innerHTML = p.colores
      .map((c) => `<button type="button" data-color="${c}" aria-pressed="${c === elegido}" aria-label="${nombreColor(c)}" style="background:${colorCss(c)}"></button>`)
      .join('');
  }

  // Al volver a dibujar el panel se conserva dónde estaba cada fila desplazada y qué botón tenía el foco.
  const desplazables = () => [
    ['pestanas', $('pestanas')],
    ['colores', $('colores')],
    ...[...document.querySelectorAll('#piezas .grupo')].map((g) => [`fila-${g.dataset.ranura}`, g.querySelector('.fila')]),
  ];

  function guardarVista() {
    const desplazamientos = new Map(desplazables().map(([clave, el]) => [clave, el.scrollLeft]));
    const foco = document.activeElement;
    let selector = null;
    if (foco && foco.closest && foco.closest('#pestanas, #piezas, #colores')) {
      if (foco.dataset.pestana) selector = `[data-pestana="${foco.dataset.pestana}"]`;
      else if (foco.dataset.pieza) selector = `[data-pieza="${foco.dataset.pieza}"]`;
      else if (foco.dataset.color) selector = `[data-color="${foco.dataset.color}"]`;
    }
    return { desplazamientos, selector };
  }

  function restaurarVista({ desplazamientos, selector }) {
    for (const [clave, el] of desplazables()) el.scrollLeft = desplazamientos.get(clave) || 0;
    const boton = selector && document.querySelector(selector);
    if (boton) boton.focus({ preventScroll: true });
  }

  function render() {
    const vista = guardarVista();
    const pestana = cat.pestanas.find((t) => t.id === pestanaActiva);
    const p = enfoque && porId.get(enfoque);
    if (!(p && p.colores && pestana.ranuras.includes(p.ranura) && estaElegida(p))) enfoque = enfoqueInicial(pestana);
    renderEscenario();
    renderGlow();
    renderPestanas();
    renderPiezas(pestana);
    renderColores();
    restaurarVista(vista);
  }

  function guardar() {
    G.guardarPartida(partida, almacen);
  }

  function aplicar(nuevo) {
    actual = nuevo;
    partida = G.conLook(partida, cat.personaje.id, actual);
    guardar();
    render();
  }

  // Cambia el vestidor al personaje dado, con su look guardado.
  function activarPersonaje(nuevoCat) {
    cat = nuevoCat;
    indexar();
    actual = G.lookDe(partida, cat);
    pestanaActiva = cat.pestanas[0].id;
    enfoque = null;
    partida = G.conUltimo(partida, cat.personaje.id);
    guardar();
    render();
  }

  function elegirPiezaDeRanura(base, id) {
    const p = porId.get(id);
    const r = ranuras.get(p.ranura);
    const anterior = base.piezas[r.id].color;
    // El color pasa de una pieza a otra solo si comparten paleta (p. ej. todos los peinados): así, al volver a la pieza
    // de la serie, vuelve con su color de la serie (y la barra a 0), y no con el de la prenda que se probó.
    const previa = porId.get(base.piezas[r.id].id);
    const mismaPaleta = Boolean(previa && previa.colores && p.colores && previa.colores.length === p.colores.length && previa.colores.every((c, i) => c === p.colores[i]));
    const color = mismaPaleta && p.colores.includes(anterior) ? anterior : undefined;
    enfoque = id;
    aplicar(E.elegirPieza(cat, base, id, color));
  }

  function alElegirPieza(id) {
    const p = porId.get(id);
    if (!p) return;
    const r = ranuras.get(p.ranura);
    if (esMultiple(r)) {
      const nuevo = E.alternarExtra(cat, actual, id);
      enfoque = Object.hasOwn(nuevo.extras, id) ? id : null;
      aplicar(nuevo);
      return;
    }
    if (E.estaBloqueada(cat, actual, id)) {
      abrirDialogo('pieza', id);
      return;
    }
    elegirPiezaDeRanura(actual, id);
  }

  // ───────────── ventanas: Escape cierra, el foco no se sale y vuelve a donde estaba ─────────────
  // Devuelve la función para cerrar; al cerrarse, el foco vuelve a lo que devuelva `volverA()`.
  function atraparFoco(capa, alCerrar) {
    capa.addEventListener('keydown', (e) => {
      if (capa.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        alCerrar();
        return;
      }
      if (e.key !== 'Tab') return;
      const enfocables = [...capa.querySelectorAll('button:not([disabled]), a[href]')];
      if (!enfocables.length) return;
      const i = enfocables.indexOf(document.activeElement);
      const siguiente = e.shiftKey ? (i <= 0 ? enfocables.length - 1 : i - 1) : (i === enfocables.length - 1 ? 0 : i + 1);
      e.preventDefault();
      enfocables[siguiente].focus();
    });
  }
  const enfocar = (selector) => {
    const el = selector && document.querySelector(selector);
    if (el) el.focus();
  };

  // ───────────── piezas especiales y personajes: se desbloquean con un anuncio con premio ─────────────
  // pendiente = { tipo: 'pieza' | 'personaje', id, nombre }: lo que se está por desbloquear.
  let pendiente = null;

  // La ventana dice con claridad si se verá un anuncio (un anuncio con premio debe ser una decisión de la persona).
  const etiquetaDesbloquear = () => (anuncios.hayAnuncios() ? 'Ver anuncio' : 'Desbloquear');

  function abrirDialogo(tipo, id) {
    const esPieza = tipo === 'pieza';
    const nombre = esPieza ? porId.get(id).nombre : P.PERSONAJES.find((p) => p.id === id).nombre;
    pendiente = { tipo, id, nombre };
    const conAnuncios = anuncios.hayAnuncios();
    $('mensaje-desbloqueo').textContent = '';
    $('titulo-desbloqueo').textContent = esPieza ? `${nombre} ✨` : `${nombre} 🔒`;
    $('texto-desbloqueo').textContent = esPieza
      ? conAnuncios ? 'Mira un anuncio corto para desbloquearla.' : 'Desbloquéala para usarla en tu look.'
      : conAnuncios ? `Mira un anuncio corto para desbloquear a ${nombre}.` : `Desbloquea a ${nombre} para jugar.`;
    if (!$('boton-desbloquear').disabled) $('boton-desbloquear').textContent = etiquetaDesbloquear();
    $('dialogo-desbloqueo').hidden = false;
    $('boton-desbloquear').focus();
  }

  function cerrarDialogo() {
    const cerrado = pendiente;
    pendiente = null;
    $('dialogo-desbloqueo').hidden = true;
    if (cerrado) enfocar(cerrado.tipo === 'pieza' ? `[data-pieza="${cerrado.id}"]` : `#tarjetas [data-personaje="${cerrado.id}"]`);
  }
  // Mientras se espera el anuncio con premio no se puede cerrar: un anuncio visto entero siempre da su premio, y no
  // aparece un anuncio después de que la persona dijo que no.
  atraparFoco($('dialogo-desbloqueo'), () => {
    if (!$('boton-cancelar-desbloqueo').disabled) cerrarDialogo();
  });

  // ───────────── empezar de nuevo: vuelve al look de la serie y conserva lo desbloqueado ─────────────
  function abrirReinicio() {
    $('dialogo-reiniciar').hidden = false;
    $('boton-cancelar-reinicio').focus();
  }
  function cerrarReinicio() {
    $('dialogo-reiniciar').hidden = true;
    enfocar('#boton-reiniciar');
  }
  function confirmarReinicio() {
    enfoque = null;
    aplicar({ ...E.estadoInicial(cat), desbloqueadas: [...actual.desbloqueadas] });
    cerrarReinicio();
  }
  atraparFoco($('dialogo-reiniciar'), cerrarReinicio);

  async function alDesbloquear() {
    const boton = $('boton-desbloquear');
    const pedido = pendiente;
    if (boton.disabled || !pedido) return;
    boton.disabled = true;
    $('boton-cancelar-desbloqueo').disabled = true;
    boton.textContent = 'Cargando…';
    try {
      const resultado = await anuncios.pedirPremio();
      if (pendiente !== pedido) return; // mientras pasaba el anuncio cerraron la ventana o pidieron otra cosa
      if (resultado === 'cancelado') {
        $('mensaje-desbloqueo').textContent = pedido.tipo === 'pieza'
          ? 'Necesitas ver el anuncio completo para desbloquearla. ¡Inténtalo otra vez!'
          : `Necesitas ver el anuncio completo para desbloquear a ${pedido.nombre}. ¡Inténtalo otra vez!`;
        return;
      }
      cerrarDialogo();
      // 'premio' o 'sin-anuncio' (no había anuncio que mostrar): se desbloquea y se usa
      if (pedido.tipo === 'pieza') {
        elegirPiezaDeRanura(E.desbloquear(cat, actual, pedido.id), pedido.id);
      } else {
        partida = G.desbloquearPersonaje(partida, pedido.id);
        guardar();
        renderSeleccion();
        entrarCon(pedido.id);
      }
    } finally {
      boton.disabled = false;
      $('boton-cancelar-desbloqueo').disabled = false;
      boton.textContent = etiquetaDesbloquear();
    }
  }

  // ───────────── anuncios ─────────────
  // Anuncio de mentira (solo si config.ANUNCIOS_SIMULADOS): existe en el DOM únicamente mientras se muestra.
  function mostrarAnuncioDeMentira() {
    return new Promise((resolver) => {
      const capa = document.createElement('div');
      capa.id = 'anuncio-simulado';
      capa.className = 'capa';
      capa.setAttribute('role', 'dialog');
      capa.setAttribute('aria-modal', 'true');
      capa.innerHTML = '<div class="capa-caja"><h3>Aquí va el anuncio</h3><p>Se cierra en <span id="anuncio-segundos"></span></p><button type="button" id="boton-cerrar-anuncio" class="boton boton-claro">Cerrar</button></div>';
      document.body.appendChild(capa);
      const total = config.ANUNCIO_SIMULADO_MS;
      const inicio = Date.now();
      const pintar = () => { $('anuncio-segundos').textContent = `${Math.max(0, Math.ceil((total - (Date.now() - inicio)) / 1000))} s`; };
      pintar();
      const intervalo = setInterval(pintar, 250);
      const terminar = (resultado) => {
        clearTimeout(fin);
        clearInterval(intervalo);
        capa.remove();
        resolver(resultado);
      };
      const fin = setTimeout(() => terminar('visto'), total);
      capa.querySelector('#boton-cerrar-anuncio').addEventListener('click', () => terminar('cerrado'));
    });
  }

  const google = typeof global.adBreak === 'function'
    ? { adBreak: (p) => global.adBreak(p), adConfig: (p) => { if (typeof global.adConfig === 'function') global.adConfig(p); } }
    : null;
  const anuncios = A.crearAnuncios({ config, google, mostrarSimulado: mostrarAnuncioDeMentira });

  // Cada paso con anuncio deshabilita su botón mientras espera: un doble toque ni pide dos anuncios ni avanza dos veces.
  // Mientras espera, el botón dice "Cargando…" para que no parezca roto.
  const conAnuncio = (idBoton, pedir, siguiente) => async () => {
    const boton = $(idBoton);
    if (boton.disabled) return;
    const etiqueta = boton.textContent;
    boton.disabled = true;
    boton.textContent = 'Cargando…';
    try {
      await pedir();
      siguiente();
    } finally {
      boton.disabled = false;
      boton.textContent = etiqueta;
    }
  };

  function mostrar(pantalla) {
    for (const nombre of ['inicio', 'seleccion', 'juego', 'final']) $(`pantalla-${nombre}`).hidden = pantalla !== nombre;
  }

  // ───────────── escoger personaje ─────────────
  const cargando = new Set();
  // Cada toque de tarjeta abre un turno nuevo: si mientras carga un personaje se toca otra tarjeta, gana la última y la
  // carga vieja, cuando termina, ya no entra (ni deja la ventana de desbloqueo encima del vestidor).
  let turno = 0;

  function renderSeleccion() {
    $('tarjetas').innerHTML = J.seleccion.tarjetas(P.PERSONAJES, {
      desbloqueado: (p) => G.estaDesbloqueado(partida, p),
      estadoDe: (id) => (cargando.has(id) ? 'cargando' : null),
      retrato: J.retratos.retrato,
    });
  }

  function irASeleccion() {
    $('mensaje-seleccion').textContent = '';
    renderSeleccion();
    mostrar('seleccion');
  }

  // Carga (una vez) el personaje y entra al vestidor; un doble toque en la misma tarjeta no entra dos veces.
  async function entrarCon(id) {
    if (cargando.has(id)) return;
    const mio = ++turno;
    cargando.add(id);
    $('mensaje-seleccion').textContent = '';
    renderSeleccion();
    try {
      const nuevoCat = await P.cargarPersonaje(id);
      if (mio !== turno) return; // tocaron otra tarjeta mientras cargaba
      activarPersonaje(nuevoCat);
      mostrar('juego');
    } catch {
      if (mio !== turno) return;
      const registro = P.PERSONAJES.find((p) => p.id === id);
      $('mensaje-seleccion').textContent = `No se pudo cargar a ${registro.nombre}. Inténtalo otra vez.`;
    } finally {
      cargando.delete(id);
      renderSeleccion();
    }
  }

  function alTocarTarjeta(id) {
    const registro = P.PERSONAJES.find((p) => p.id === id);
    if (!registro) return;
    if (!G.estaDesbloqueado(partida, registro)) {
      turno++; // una carga pendiente ya no entra por detrás de la ventana
      abrirDialogo('personaje', id);
    } else entrarCon(id);
  }

  // La imagen se prepara al abrir la pantalla final, no al tocar Compartir: así el menú de compartir del teléfono se
  // abre dentro del mismo toque (iOS lo rechaza si pasa mucho tiempo desde el toque).
  let imagenPreparada = null;
  let urlVistaPrevia = null;

  const crearImagen = () =>
    C.crearImagenLook(dibujo(actual), {
      texto: String(config.SITIO_URL).replace(/^https?:\/\//, ''),
      glow: E.glow(cat, actual),
      nombre: cat.personaje.nombre,
    });

  function ocultarVistaPrevia() {
    if (urlVistaPrevia) URL.revokeObjectURL(urlVistaPrevia);
    urlVistaPrevia = null;
    $('vista-previa').hidden = true;
    $('vista-previa').removeAttribute('src');
    $('camila-final').hidden = false;
  }

  function mostrarFinal() {
    $('nombre-final').textContent = cat.personaje.nombre;
    $('titulo-final').textContent = tituloFinal(E.glow(cat, actual));
    $('camila-final').innerHTML = dibujo(actual);
    $('enlace-historia').setAttribute('href', C.enlaceSalida(config.WEBTOON_URL));
    $('enlace-instagram').setAttribute('href', C.enlaceSalida(config.INSTAGRAM_URL));
    const redes = C.enlacesRedes(C.enlaceSalida(config.SITIO_URL, 'compartir'), datosDelArchivo().texto);
    for (const a of document.querySelectorAll('#redes [data-red]')) a.setAttribute('href', redes[a.dataset.red]);
    $('mensaje-final').textContent = '';
    ocultarVistaPrevia();
    imagenPreparada = crearImagen().catch(() => null);
    mostrar('final');
  }

  const MENSAJE_GUARDAR = 'Si no se descargó, mantén presionada la imagen de arriba para guardarla.';
  const MENSAJES_COMPARTIR = {
    compartido: '¡Listo! Ya la compartiste 💖',
    descargado: MENSAJE_GUARDAR,
    cancelado: '',
  };

  // Muchos navegadores dentro de apps (Instagram, TikTok…) no descargan: se muestra la imagen para guardarla a mano.
  function mostrarVistaPrevia(imagen) {
    if (urlVistaPrevia) URL.revokeObjectURL(urlVistaPrevia);
    urlVistaPrevia = URL.createObjectURL(imagen);
    $('vista-previa').src = urlVistaPrevia;
    $('vista-previa').hidden = false;
    $('camila-final').hidden = true;
  }

  const datosDelArchivo = () => {
    const n = E.glow(cat, actual);
    return {
      titulo: `${n < 0 ? 'Glow-down' : 'Glow-up'} de ${cat.personaje.nombre}`,
      texto: C.textoCompartir(cat.personaje.nombre, n),
      nombreArchivo: C.nombreArchivoLook(cat.personaje.id, n),
    };
  };

  async function alDescargar() {
    const boton = $('boton-descargar');
    boton.disabled = true;
    try {
      const imagen = (await imagenPreparada) || (await crearImagen());
      C.descargarImagen(imagen, { doc: global.document, nombreArchivo: datosDelArchivo().nombreArchivo });
      mostrarVistaPrevia(imagen);
      $('mensaje-final').textContent = MENSAJE_GUARDAR;
    } catch {
      $('mensaje-final').textContent = 'No pude crear la imagen. ¡Inténtalo otra vez!';
    } finally {
      boton.disabled = false;
    }
  }

  async function alCompartir() {
    const boton = $('boton-compartir');
    boton.disabled = true;
    try {
      const imagen = (await imagenPreparada) || (await crearImagen());
      const resultado = await C.compartirImagen(imagen, { nav: global.navigator, doc: global.document, ...datosDelArchivo() });
      if (resultado === 'descargado') mostrarVistaPrevia(imagen);
      $('mensaje-final').textContent = MENSAJES_COMPARTIR[resultado];
    } catch {
      $('mensaje-final').textContent = 'No pude crear la imagen. ¡Inténtalo otra vez!';
    } finally {
      boton.disabled = false;
    }
  }

  $('pestanas').addEventListener('click', (e) => {
    const boton = e.target.closest('[data-pestana]');
    if (!boton) return;
    pestanaActiva = boton.dataset.pestana;
    enfoque = null;
    render();
  });
  $('piezas').addEventListener('click', (e) => {
    const boton = e.target.closest('[data-pieza]');
    if (boton) alElegirPieza(boton.dataset.pieza);
  });
  $('colores').addEventListener('click', (e) => {
    const boton = e.target.closest('[data-color]');
    if (boton && enfoque) aplicar(E.colorearPieza(cat, actual, enfoque, boton.dataset.color));
  });
  $('boton-jugar').addEventListener('click', conAnuncio('boton-jugar', () => anuncios.mostrarInicio(), irASeleccion));
  $('tarjetas').addEventListener('click', (e) => {
    const tarjeta = e.target.closest('[data-personaje]');
    if (tarjeta) alTocarTarjeta(tarjeta.dataset.personaje);
  });
  $('boton-cambiar').addEventListener('click', irASeleccion);
  $('boton-otro').addEventListener('click', irASeleccion);
  $('boton-listo').addEventListener('click', conAnuncio('boton-listo', () => anuncios.mostrarFin(), mostrarFinal));
  $('boton-volver').addEventListener('click', () => mostrar('juego'));
  $('boton-compartir').addEventListener('click', alCompartir);
  $('boton-descargar').addEventListener('click', alDescargar);
  $('boton-reiniciar').addEventListener('click', abrirReinicio);
  $('boton-confirmar-reinicio').addEventListener('click', confirmarReinicio);
  $('boton-cancelar-reinicio').addEventListener('click', cerrarReinicio);
  $('boton-desbloquear').addEventListener('click', alDesbloquear);
  $('boton-cancelar-desbloqueo').addEventListener('click', cerrarDialogo);

  $('camila-inicio').innerHTML = dibujo(actual);
  render();
})(globalThis);
