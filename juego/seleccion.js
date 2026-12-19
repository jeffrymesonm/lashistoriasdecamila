// seleccion.js — el HTML de las tarjetas de "¿A quién le toca hoy?" (puro: lo conecta juego.js).
(function (global) {
  'use strict';

  // opciones: desbloqueado(registro) → bool, estadoDe(id) → null | 'cargando', retrato(id) → svg | null
  function tarjetas(lista, { desbloqueado, estadoDe, retrato }) {
    return lista
      .map((p) => {
        const candado = !desbloqueado(p);
        const cara = retrato(p.id) || `<span class="inicial" aria-hidden="true">${p.nombre.replace(/^La /, '').charAt(0).toUpperCase()}</span>`;
        const etiqueta = candado ? `${p.nombre} (con anuncio)` : p.nombre;
        return `<button type="button" class="tarjeta" data-personaje="${p.id}"${candado ? ' data-candado="1"' : ''} aria-label="${etiqueta}">` +
          `<span class="tarjeta-cara">${cara}</span><span class="tarjeta-nombre">${p.nombre}</span>` +
          (candado ? '<span class="candado" aria-hidden="true">🔒</span>' : '') +
          (estadoDe(p.id) === 'cargando' ? '<span class="tarjeta-estado">Cargando…</span>' : '') +
          '</button>';
      })
      .join('');
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { tarjetas };
  } else {
    (global.Juego = global.Juego || {}).seleccion = { tarjetas };
  }
})(globalThis);
