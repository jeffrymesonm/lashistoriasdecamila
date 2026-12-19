// personajes.js — el registro de personajes (quién es libre y quién se desbloquea con un anuncio) y la carga de sus
// archivos. Camila viene en la carga inicial; los demás se cargan con <script> al escogerlos.
(function (global) {
  'use strict';

  const archivosDe = (id) => ['base.js', 'piezas.js', 'catalogo.js'].map((f) => `personajes/${id}/${f}`);
  const PERSONAJES = [
    { id: 'camila', nombre: 'Camila', acceso: 'libre', archivos: [] },
    { id: 'valeria', nombre: 'Valeria', acceso: 'libre', archivos: archivosDe('valeria') },
    { id: 'daniela', nombre: 'Daniela', acceso: 'libre', archivos: archivosDe('daniela') },
    { id: 'jefa', nombre: 'La jefa', acceso: 'libre', archivos: archivosDe('jefa') },
    { id: 'mateo', nombre: 'Mateo', acceso: 'anuncio', archivos: archivosDe('mateo') },
    { id: 'sebastian', nombre: 'Sebastián', acceso: 'anuncio', archivos: archivosDe('sebastian') },
    { id: 'senor-fideos', nombre: 'Señor de los fideos', acceso: 'anuncio', archivos: archivosDe('senor-fideos') },
  ];

  const catalogoDeCamila = () => (typeof require === 'function' ? require('./catalogo.js').catalogo : global.Juego.catalogo);

  // doc: dónde se agregan los <script>; catalogos: donde cada personajes/<id>/catalogo.js se registra.
  // esperaMs: si un archivo no responde en ese tiempo (red colgada), se da por fallado y se puede reintentar.
  function crearCargador({ doc, catalogos, esperaMs = 12000 }) {
    const cargas = new Map();

    const quitar = (el) => {
      try {
        if (doc.head.removeChild) doc.head.removeChild(el);
      } catch {
        /* ya no estaba */
      }
    };
    const script = (src) =>
      new Promise((ok, mal) => {
        const el = doc.createElement('script');
        let terminado = false;
        const terminar = (fallo) => {
          if (terminado) return;
          terminado = true;
          clearTimeout(reloj);
          if (!fallo) return ok();
          quitar(el);
          mal(new Error('no cargó'));
        };
        const reloj = setTimeout(() => terminar(true), esperaMs);
        el.onload = () => terminar(false);
        el.onerror = () => terminar(true);
        el.src = src;
        doc.head.appendChild(el);
      });

    async function cargarArchivos(registro) {
      for (const archivo of registro.archivos) await script(archivo);
      const cat = catalogos[registro.id];
      if (!cat) throw new Error('no cargó');
      return cat;
    }

    function cargarPersonaje(id) {
      const registro = PERSONAJES.find((p) => p.id === id);
      if (!registro) return Promise.reject(new Error('personaje desconocido'));
      if (!registro.archivos.length) return Promise.resolve(catalogoDeCamila());
      if (catalogos[id]) return Promise.resolve(catalogos[id]);
      if (!cargas.has(id)) {
        const carga = cargarArchivos(registro).catch(() => {
          cargas.delete(id); // se puede reintentar
          throw new Error('no cargó');
        });
        cargas.set(id, carga);
      }
      return cargas.get(id);
    }

    return { cargarPersonaje };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PERSONAJES, crearCargador };
  } else {
    const J = (global.Juego = global.Juego || {});
    J.catalogos = J.catalogos || {};
    J.personajes = { PERSONAJES, crearCargador, ...crearCargador({ doc: global.document, catalogos: J.catalogos }) };
  }
})(globalThis);
