// camila.js — junta las capas de un look en un solo SVG de 560×1280.
// El cuerpo y las manos son grupos fijos; todo lo demás lo aportan las piezas elegidas en el estado.
(function (global) {
  'use strict';
  // 'mangas' va encima de los brazos (las manos fijas) y 'cabeza' (fija, opcional) encima de la ropa: así un cuello o
  // un vestido nunca tapan la barbilla de los personajes copiados de la serie. 'pelo-medio': mechones largos que caen
  // por delante de la ropa pero detrás de los brazos (como en los videos). 'flequillo': pelo encima de la cara pero
  // debajo de cejas y ojos (en algunos personajes de la serie las cejas se dibujan encima del pelo).
  const ORDEN_DIBUJO = ['pelo-atras', 'cuerpo', 'zapatos', 'ropa', 'pelo-medio', 'manos', 'mangas', 'cabeza', 'flequillo', 'cara', 'unas', 'pelo-frente', 'lentes', 'extras'];
  const FIJOS = ['cuerpo', 'manos', 'cabeza'];

  // Los personajes de la serie con pantalón llevan los zapatos encima del pantalón (así se dibujan en los videos).
  const ORDEN_ZAPATOS_ENCIMA = ORDEN_DIBUJO.filter((c) => c !== 'zapatos').flatMap((c) => (c === 'ropa' ? ['ropa', 'zapatos'] : [c]));
  const ordenDe = (cat) => (cat.zapatosEncima ? ORDEN_ZAPATOS_ENCIMA : ORDEN_DIBUJO);

  const indices = new WeakMap();
  function piezasPorId(cat) {
    let mapa = indices.get(cat);
    if (!mapa) {
      mapa = new Map(cat.piezas.map((p) => [p.id, p]));
      indices.set(cat, mapa);
    }
    return mapa;
  }

  // ctx = { glow }: lo usan las piezas que dependen de la barra (la cara "Automática").
  function renderizarPersonaje(cat, estado, ctx = { glow: 0 }) {
    const porId = piezasPorId(cat);
    const capas = {};
    for (const nombre of ORDEN_DIBUJO) capas[nombre] = FIJOS.includes(nombre) ? [cat.fijos[nombre] ? cat.fijos[nombre]() : ''] : [];

    const aportar = (id, color) => {
      const pieza = porId.get(id);
      if (!pieza) throw new Error('pieza desconocida');
      for (const [capa, svg] of Object.entries(pieza.dibujar(color, estado, ctx))) {
        if (!capas[capa] || FIJOS.includes(capa)) throw new Error(`capa desconocida: ${capa}`);
        capas[capa].push(svg);
      }
    };

    for (const ranura of cat.ranuras) {
      if (Array.isArray(ranura.original)) {
        // en el orden del catálogo, no en el orden en que se tocaron: el mismo look siempre se dibuja igual
        for (const pieza of cat.piezas) {
          if (pieza.ranura === ranura.id && Object.hasOwn(estado.extras, pieza.id)) aportar(pieza.id, estado.extras[pieza.id]);
        }
      } else {
        const elegida = estado.piezas[ranura.id];
        aportar(elegida.id, elegida.color);
      }
    }

    const grupos = ordenDe(cat).map((nombre) => `<g data-capa="${nombre}">${capas[nombre].join('')}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cat.viewBox}" data-personaje="${cat.personaje.id}" role="img" aria-label="${cat.personaje.nombre}">${grupos}</svg>`;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { renderizarPersonaje, ORDEN_DIBUJO };
  } else {
    const J = (global.Juego = global.Juego || {});
    J.renderizarPersonaje = renderizarPersonaje;
    J.ORDEN_DIBUJO = ORDEN_DIBUJO;
  }
})(globalThis);
