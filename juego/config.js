// config.js — direcciones e interruptores del juego. Se edita aquí; el resto del código solo lee Juego.config.
(function (global) {
  'use strict';

  const SITIO_PROVISIONAL = 'https://ejemplo.com/juego/';

  const POR_DEFECTO = {
    // Dirección que sale al pie de la imagen para compartir. Mientras siga siendo la provisional, en un sitio real
    // (http/https) se usa la dirección de la propia página; solo se edita aquí para poner otra.
    SITIO_URL: SITIO_PROVISIONAL,
    WEBTOON_URL: '../capitulos/leer.html',
    INSTAGRAM_URL: 'https://instagram.com/camiglowup1',
    ANUNCIOS_SIMULADOS: false,
    ANUNCIO_TIMEOUT_MS: 8000, // tiempo máximo para que Google responda
    ANUNCIO_MAX_MS: 90000, // tope para un anuncio que ya empezó y se cuelga
    ANUNCIO_ESPERA_LISTO_MS: 1500, // espera máxima a que Google avise que está listo (bloqueadores de anuncios)
    ANUNCIO_SIMULADO_MS: 3000,
    // RESERVADO: hoy nada del juego lee estos valores. Los controles reales de Google (anuncios no personalizados,
    // tratamiento para niños, consentimiento en EEE/Reino Unido) se configuran en la etiqueta de Google y en un aviso
    // de consentimiento del sitio. Ver LEEME.md, paso 7.
    GOOGLE: { noDirigidoANinos: true, consentimiento: null },
  };

  const HOSTS_LOCALES = ['localhost', '127.0.0.1'];

  // El anuncio de mentira solo se puede pedir desde un archivo abierto con doble clic o desde localhost.
  function esEntornoLocal(ubicacion) {
    return ubicacion.protocol === 'file:' || HOSTS_LOCALES.includes(ubicacion.hostname);
  }

  // Carpeta de la página en un sitio real: https://camila.example/juego/index.html → https://camila.example/juego/
  function sitioDeLaPagina(ubicacion) {
    if (ubicacion.protocol !== 'http:' && ubicacion.protocol !== 'https:') return null;
    const carpeta = (ubicacion.pathname || '/').replace(/[^/]*$/, '');
    return `${ubicacion.protocol}//${ubicacion.host || ubicacion.hostname}${carpeta}`;
  }

  function crearConfig(ubicacion) {
    const pidioSimulados = new URLSearchParams(ubicacion.search || '').has('anuncios-simulados');
    const sitio = POR_DEFECTO.SITIO_URL === SITIO_PROVISIONAL ? sitioDeLaPagina(ubicacion) || SITIO_PROVISIONAL : POR_DEFECTO.SITIO_URL;
    return Object.assign({}, POR_DEFECTO, {
      SITIO_URL: sitio,
      GOOGLE: Object.assign({}, POR_DEFECTO.GOOGLE),
      ANUNCIOS_SIMULADOS: esEntornoLocal(ubicacion) && pidioSimulados,
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { crearConfig };
  } else {
    const Juego = (global.Juego = global.Juego || {});
    Juego.config = crearConfig(global.location);
  }
})(globalThis);
