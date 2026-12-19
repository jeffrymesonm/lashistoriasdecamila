// compartir.js — enlaces de salida, imagen del look y compartir (menú del teléfono o descarga).
(function (global) {
  'use strict';

  const NOMBRE_ARCHIVO = 'glow-up-camila.png';

  // Agrega ?utm_source=juego (o &) conservando la consulta y el hash; no repite un utm_source que ya exista.
  function enlaceSalida(base, utm = 'juego') {
    const [sinHash, ...resto] = String(base).split('#');
    if (/[?&]utm_source=/.test(sinHash)) return String(base);
    const hash = resto.length ? `#${resto.join('#')}` : '';
    return `${sinHash}${sinHash.includes('?') ? '&' : '?'}utm_source=${encodeURIComponent(utm)}${hash}`;
  }

  // glow-up-camila.png, glow-down-valeria.png o look-mateo.png
  function nombreArchivoLook(personajeId, glow) {
    const lado = glow > 0 ? 'glow-up' : glow < 0 ? 'glow-down' : 'look';
    return `${lado}-${personajeId}.png`;
  }

  function descargarImagen(blob, { doc, nombreArchivo = NOMBRE_ARCHIVO }) {
    const url = URL.createObjectURL(blob);
    const ancla = doc.createElement('a');
    ancla.href = url;
    ancla.download = nombreArchivo;
    ancla.click();
    const pendiente = setTimeout(() => URL.revokeObjectURL(url), 10000);
    if (pendiente && pendiente.unref) pendiente.unref();
  }

  // 'compartido' (menú del teléfono) | 'cancelado' (la persona cerró el menú) | 'descargado' (sin menú, o falló).
  async function compartirImagen(blob, { nav, doc, titulo = 'Glow-up de Camila', texto = '¡Mira el glow-up que le hice a Camila!', nombreArchivo = NOMBRE_ARCHIVO }) {
    const archivo = typeof File === 'function' ? new File([blob], nombreArchivo, { type: 'image/png' }) : blob;
    const puede = nav && typeof nav.share === 'function' && (typeof nav.canShare !== 'function' || nav.canShare({ files: [archivo] }));
    if (puede) {
      try {
        await nav.share({ files: [archivo], title: titulo, text: texto });
        return 'compartido';
      } catch (error) {
        if (error && error.name === 'AbortError') return 'cancelado';
        // cualquier otro error: se intenta la descarga
      }
    }
    descargarImagen(blob, { doc, nombreArchivo });
    return 'descargado';
  }

  // Enlaces para compartir el juego (no la imagen: las redes no aceptan imágenes desde un enlace). Sirven en PC.
  function enlacesRedes(url, texto) {
    const e = encodeURIComponent;
    return {
      whatsapp: `https://wa.me/?text=${e(`${texto} ${url}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
      x: `https://twitter.com/intent/tweet?text=${e(texto)}&url=${e(url)}`,
    };
  }

  function cargarImagen(url) {
    return new Promise((ok, mal) => {
      const imagen = new Image();
      imagen.onload = () => ok(imagen);
      imagen.onerror = () => mal(new Error('no se pudo dibujar a Camila'));
      imagen.src = url;
    });
  }

  // PNG de 1080×1350 (tamaño de las páginas de la serie): pared lila, Camila, el porcentaje arriba y `texto` al pie. Solo navegador.
  // Rótulo grande de la imagen según el lado de la barra.
  function rotuloGlow(glow) {
    if (glow === null || glow === undefined) return '¡GLOW-UP!';
    if (glow > 0) return `¡GLOW-UP ${glow}%!`;
    if (glow < 0) return `¡GLOW-DOWN ${-glow}%!`;
    return '¡TAL CUAL!';
  }

  // Texto que acompaña a la imagen al compartirla.
  function textoCompartir(nombre, glow) {
    if (glow > 0) return `¡Mira el glow-up que le hice a ${nombre}!`;
    if (glow < 0) return `¡Mira el glow-down que le hice a ${nombre}!`;
    return `¡Mira cómo quedó ${nombre}!`;
  }

  async function crearImagenLook(svg, { texto = '', glow = null, nombre = '' } = {}) {
    const ANCHO = 1080;
    const ALTO = 1350;
    try {
      await global.document.fonts.ready;
    } catch {
      /* sin fuentes personalizadas: se usan las del sistema */
    }
    const lienzo = global.document.createElement('canvas');
    lienzo.width = ANCHO;
    lienzo.height = ALTO;
    const ctx = lienzo.getContext('2d');

    ctx.fillStyle = '#B29BD0';
    ctx.fillRect(0, 0, ANCHO, ALTO);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let fila = 0, y = 40; y < ALTO; fila++, y += 92) {
      for (let x = fila % 2 ? 80 : 34; x < ANCHO; x += 92) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#8F6140';
    ctx.fillRect(0, 1060, ANCHO, ALTO - 1060);

    const imagen = await cargarImagen('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="560" height="1280" ')));
    const alto = nombre ? 1110 : 1180;
    const ancho = (alto * 560) / 1280;
    ctx.drawImage(imagen, (ANCHO - ancho) / 2, nombre ? 180 : 110, ancho, alto);

    const rotulado = (t, y, fuente, relleno, trazo) => {
      ctx.font = fuente;
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = trazo;
      ctx.strokeStyle = '#000000';
      ctx.strokeText(t, ANCHO / 2, y);
      ctx.fillStyle = relleno;
      ctx.fillText(t, ANCHO / 2, y);
    };
    if (nombre) rotulado(nombre, 74, '64px "Bagel Fat One", system-ui, sans-serif', '#FFCE2E', 12);
    rotulado(rotuloGlow(glow), nombre ? 166 : 96, '96px "Bagel Fat One", system-ui, sans-serif', glow < 0 ? '#C98A4B' : '#FF4B6E', 16);
    if (texto) rotulado(texto, 1324, '700 44px "Zen Maru Gothic", system-ui, sans-serif', '#FFFFFF', 9);

    return new Promise((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('no se pudo crear la imagen'))), 'image/png'));
  }

  const api = { enlaceSalida, compartirImagen, descargarImagen, enlacesRedes, nombreArchivoLook, crearImagenLook, rotuloGlow, textoCompartir };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    (global.Juego = global.Juego || {}).compartir = api;
  }
})(globalThis);
