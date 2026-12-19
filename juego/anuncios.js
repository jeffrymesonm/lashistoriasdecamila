// anuncios.js — el único enganche de anuncios del juego. Tiene la forma de adBreak() de Google (H5 Games Ads): para
// activar Google solo hay que pasar `google` (window.adBreak y window.adConfig); el resto del juego no cambia.
// Los nombres de parámetros de adBreak deben revisarse contra la documentación vigente de Google al activar (ver LEEME.md).
//
// Tres puntos de anuncio, ninguno más:  mostrarInicio() al tocar "Jugar", mostrarFin() al tocar "¡Listo!",
// pedirPremio() para desbloquear una pieza especial. Ningún método rechaza: si no hay anuncio (sin Google, bloqueador,
// sin anuncio disponible, error o tiempo agotado) el juego sigue.
//
// Tiempos (config.js):
//  · ANUNCIO_ESPERA_LISTO_MS: si Google todavía no avisó con onReady (típico de un bloqueador de anuncios), solo se
//    espera este rato antes de seguir sin anuncio.
//  · ANUNCIO_TIMEOUT_MS: tiempo máximo para que Google responda que hay (o no) un anuncio.
//  · ANUNCIO_MAX_MS: cuando el anuncio ya empezó (beforeAd / beforeReward) el límite anterior deja de aplicar, porque
//    un anuncio real dura más de 8 s; queda solo este tope largo para no congelar el juego si algo se cuelga.
(function (global) {
  'use strict';

  // google: null | { adBreak(params), adConfig(params) }
  // mostrarSimulado(tipo: 'inicio'|'fin'|'premio'): Promise<'visto'|'cerrado'>  (anuncio de mentira, solo en desarrollo)
  function crearAnuncios({ config, google = null, mostrarSimulado = null }) {
    const pendientes = new Map();
    const esperandoListo = new Set();
    const sabeAvisar = Boolean(google && typeof google.adConfig === 'function');
    let googleListo = !sabeAvisar; // sin adConfig no hay forma de saberlo: se asume listo

    if (sabeAvisar) {
      try {
        google.adConfig({
          sound: 'off', // el juego no tiene sonido
          preloadAdBreaks: 'on',
          onReady: () => {
            googleListo = true;
            for (const arrancar of [...esperandoListo]) arrancar();
          },
        });
      } catch {
        /* sin configuración: Google usa sus valores por defecto (y no avisará que está listo) */
      }
    }

    // Una sola petición por clave a la vez (doble toque) y con tiempo límite, para no congelar el juego.
    // iniciar(terminar, alEmpezarAnuncio): llamar a alEmpezarAnuncio() cuando el anuncio ya está en pantalla.
    function unaVez(clave, porDefecto, iniciar) {
      if (pendientes.has(clave)) return pendientes.get(clave);
      let resolver;
      let temporizador;
      let listo = false;
      const promesa = new Promise((ok) => { resolver = ok; });
      const terminar = (valor) => {
        if (listo) return;
        listo = true;
        clearTimeout(temporizador);
        pendientes.delete(clave);
        resolver(valor);
      };
      const programar = (ms) => {
        clearTimeout(temporizador);
        temporizador = setTimeout(() => terminar(porDefecto), ms);
      };
      const alEmpezarAnuncio = () => {
        if (!listo) programar(config.ANUNCIO_MAX_MS);
      };
      pendientes.set(clave, promesa);
      programar(config.ANUNCIO_TIMEOUT_MS);
      try {
        iniciar(terminar, alEmpezarAnuncio);
      } catch {
        terminar(porDefecto);
      }
      return promesa;
    }

    // Pide el anuncio a Google cuando está listo; si no lo está, espera un rato corto y sigue sin anuncio.
    function cuandoGoogleEsteListo(terminar, porDefecto, pedir) {
      const lanzar = () => {
        try {
          pedir();
        } catch {
          terminar(porDefecto);
        }
      };
      if (googleListo) {
        lanzar();
        return;
      }
      let hecho = false;
      const arrancar = () => {
        if (hecho) return;
        hecho = true;
        esperandoListo.delete(arrancar);
        clearTimeout(espera);
        lanzar();
      };
      const espera = setTimeout(() => {
        if (hecho) return;
        hecho = true;
        esperandoListo.delete(arrancar);
        terminar(porDefecto);
      }, config.ANUNCIO_ESPERA_LISTO_MS);
      esperandoListo.add(arrancar);
    }

    const hayDeMentira = () => Boolean(config.ANUNCIOS_SIMULADOS && mostrarSimulado);

    function pasoSimple(clave, tipoGoogle, nombre, tipoSimulado) {
      return unaVez(clave, undefined, (terminar, alEmpezarAnuncio) => {
        if (google) {
          cuandoGoogleEsteListo(terminar, undefined, () =>
            google.adBreak({ type: tipoGoogle, name: nombre, beforeAd: alEmpezarAnuncio, adBreakDone: () => terminar(undefined) }));
        } else if (hayDeMentira()) {
          Promise.resolve(mostrarSimulado(tipoSimulado)).then(() => terminar(undefined), () => terminar(undefined));
        } else {
          terminar(undefined);
        }
      });
    }

    function pedirPremio() {
      return unaVez('premio', 'sin-anuncio', (terminar, alEmpezarAnuncio) => {
        if (google) {
          let visto = false;
          let cancelado = false;
          cuandoGoogleEsteListo(terminar, 'sin-anuncio', () =>
            google.adBreak({
              type: 'reward',
              name: 'pieza-especial',
              beforeAd: alEmpezarAnuncio,
              beforeReward: (mostrarAnuncio) => {
                alEmpezarAnuncio();
                mostrarAnuncio();
              },
              adViewed: () => { visto = true; },
              adDismissed: () => { cancelado = true; },
              adBreakDone: () => terminar(visto ? 'premio' : cancelado ? 'cancelado' : 'sin-anuncio'),
            }));
        } else if (hayDeMentira()) {
          Promise.resolve(mostrarSimulado('premio')).then(
            (resultado) => terminar(resultado === 'visto' ? 'premio' : 'cancelado'),
            () => terminar('sin-anuncio'),
          );
        } else {
          terminar('sin-anuncio');
        }
      });
    }

    return {
      mostrarInicio: () => pasoSimple('inicio', 'start', 'inicio-juego', 'inicio'),
      mostrarFin: () => pasoSimple('fin', 'next', 'look-terminado', 'fin'),
      pedirPremio,
      // ¿Se va a mostrar algún anuncio? (la ventana de desbloqueo debe avisarlo antes de que empiece)
      hayAnuncios: () => Boolean(google) || hayDeMentira(),
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { crearAnuncios };
  } else {
    (global.Juego = global.Juego || {}).anuncios = { crearAnuncios };
  }
})(globalThis);
