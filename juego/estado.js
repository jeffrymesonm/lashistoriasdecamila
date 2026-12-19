// estado.js — estado del look de un personaje, glow-up y guardado. Lógica pura: no toca el DOM.
// Todas las funciones reciben el catálogo (`cat`) y devuelven estados nuevos sin modificar el recibido.
(function (global) {
  'use strict';

  const CLAVE_GUARDADO = 'glowup-camila:v1';
  const VERSION = 1;

  const indices = new WeakMap();
  function indice(cat) {
    let i = indices.get(cat);
    if (!i) {
      i = { piezas: new Map(cat.piezas.map((p) => [p.id, p])), ranuras: new Map(cat.ranuras.map((r) => [r.id, r])) };
      indices.set(cat, i);
    }
    return i;
  }

  const esMultiple = (ranura) => Array.isArray(ranura.original);
  const esObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  const colorInicial = (pieza) => (pieza.colores && pieza.colores.length ? pieza.colores[0] : null);
  const colorSeguro = (pieza, color) => (pieza.colores && pieza.colores.includes(color) ? color : colorInicial(pieza));
  const estaBloqueadaPieza = (estado, pieza) => Boolean(pieza.especial) && !estado.desbloqueadas.includes(pieza.id);

  function piezaOError(cat, id) {
    const pieza = indice(cat).piezas.get(id);
    if (!pieza) throw new Error('pieza desconocida');
    return pieza;
  }
  const ranuraDe = (cat, pieza) => indice(cat).ranuras.get(pieza.ranura);

  function resolverColor(pieza, color) {
    if (color === undefined) return colorInicial(pieza);
    if (!pieza.colores || !pieza.colores.includes(color)) throw new Error('color invalido');
    return color;
  }

  function estadoInicial(cat) {
    const piezas = {};
    const extras = {};
    for (const r of cat.ranuras) {
      if (esMultiple(r)) {
        for (const id of r.original) extras[id] = colorInicial(piezaOError(cat, id));
      } else {
        const pieza = piezaOError(cat, r.original);
        piezas[r.id] = { id: pieza.id, color: colorInicial(pieza) };
      }
    }
    return { piezas, extras, desbloqueadas: [] };
  }

  function elegirPieza(cat, estado, piezaId, color) {
    const pieza = piezaOError(cat, piezaId);
    if (esMultiple(ranuraDe(cat, pieza))) throw new Error('es un extra: usa alternarExtra');
    if (estaBloqueadaPieza(estado, pieza)) throw new Error('pieza bloqueada');
    const elegido = resolverColor(pieza, color);
    return { ...estado, piezas: { ...estado.piezas, [pieza.ranura]: { id: pieza.id, color: elegido } } };
  }

  function colorearPieza(cat, estado, piezaId, color) {
    const pieza = piezaOError(cat, piezaId);
    const multiple = esMultiple(ranuraDe(cat, pieza));
    const elegida = multiple ? Object.hasOwn(estado.extras, piezaId) : estado.piezas[pieza.ranura].id === piezaId;
    if (!elegida) throw new Error('pieza no elegida');
    const elegido = resolverColor(pieza, color);
    if (multiple) return { ...estado, extras: { ...estado.extras, [piezaId]: elegido } };
    return { ...estado, piezas: { ...estado.piezas, [pieza.ranura]: { id: piezaId, color: elegido } } };
  }

  function alternarExtra(cat, estado, piezaId) {
    const pieza = piezaOError(cat, piezaId);
    if (!esMultiple(ranuraDe(cat, pieza))) throw new Error('no es un extra');
    const extras = { ...estado.extras };
    if (Object.hasOwn(extras, piezaId)) delete extras[piezaId];
    else extras[piezaId] = colorInicial(pieza);
    return { ...estado, extras };
  }

  function desbloquear(cat, estado, piezaId) {
    const pieza = piezaOError(cat, piezaId);
    if (!pieza.especial) throw new Error('la pieza no es especial');
    if (estado.desbloqueadas.includes(piezaId)) return estado;
    return { ...estado, desbloqueadas: [...estado.desbloqueadas, piezaId] };
  }

  const estaBloqueada = (cat, estado, piezaId) => estaBloqueadaPieza(estado, piezaOError(cat, piezaId));

  // −1, 0 o +1 según el rumbo de una pieza que no es la de la serie (sin rumbo = neutra).
  const sentido = (pieza) => (pieza.rumbo === 'sube' ? 1 : pieza.rumbo === 'baja' ? -1 : 0);

  // Valor de una ranura: la pieza de la serie solo sube si se le cambió el color; las demás, según su rumbo.
  // En extras manda el signo de la suma (un extra que sube y uno que baja se anulan).
  function valorRanura(cat, r, base, estado) {
    if (!esMultiple(r)) {
      const elegida = estado.piezas[r.id];
      const original = base.piezas[r.id];
      if (elegida.id === original.id) return cat.colorSube && elegida.color !== original.color ? 1 : 0;
      return sentido(piezaOError(cat, elegida.id));
    }
    let suma = 0;
    for (const [id, color] of Object.entries(estado.extras)) {
      if (r.original.includes(id)) suma += cat.colorSube && color !== base.extras[id] ? 1 : 0;
      else suma += sentido(piezaOError(cat, id));
    }
    for (const id of r.original) {
      if (!Object.hasOwn(estado.extras, id) && piezaOError(cat, id).alQuitar === 'sube') suma += 1;
    }
    return Math.sign(suma);
  }

  const pesos = new WeakMap();
  function pesosDe(cat) {
    let w = pesos.get(cat);
    if (!w) {
      const conPeso = cat.ranuras.filter((r) => r.peso > 0);
      const puedeBajar = (r) => cat.piezas.some((p) => p.ranura === r.id && p.rumbo === 'baja');
      w = { sube: conPeso.reduce((s, r) => s + r.peso, 0), baja: conPeso.filter(puedeBajar).reduce((s, r) => s + r.peso, 0) };
      pesos.set(cat, w);
    }
    return w;
  }

  // De −100 (glow-down total) a 100 (glow-up total); 0 = el look de la serie. Las ranuras con peso 0 (la cara) no cuentan.
  function glow(cat, estado) {
    const base = estadoInicial(cat);
    const W = pesosDe(cat);
    let arriba = 0;
    let abajo = 0;
    for (const r of cat.ranuras) {
      if (!(r.peso > 0)) continue;
      const v = valorRanura(cat, r, base, estado);
      if (v > 0) arriba += r.peso;
      if (v < 0) abajo += r.peso;
    }
    const valor = Math.round((100 * arriba) / W.sube - (W.baja ? (100 * abajo) / W.baja : 0)) || 0;
    return Math.max(-100, Math.min(100, valor));
  }

  const serializar = (estado) =>
    JSON.stringify({ v: VERSION, piezas: estado.piezas, extras: estado.extras, desbloqueadas: estado.desbloqueadas });

  // Nunca lanza: lo que no se entiende vuelve al "antes" de su ranura.
  function restaurar(cat, texto) {
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch {
      return estadoInicial(cat);
    }
    return restaurarDatos(cat, datos);
  }

  // Lo mismo, a partir de los datos ya leídos. Una versión que no es la nuestra vuelve al look de la serie.
  function restaurarDatos(cat, datos) {
    const base = estadoInicial(cat);
    if (!esObjeto(datos)) return base;
    if (datos.v !== undefined && datos.v !== VERSION) return base;

    const { piezas: porId, ranuras } = indice(cat);
    const desbloqueadas = (Array.isArray(datos.desbloqueadas) ? datos.desbloqueadas : []).filter(
      (id, i, todos) => typeof id === 'string' && todos.indexOf(id) === i && porId.has(id) && porId.get(id).especial,
    );
    const conDesbloqueos = { ...base, desbloqueadas };

    const piezas = { ...base.piezas };
    const guardadas = esObjeto(datos.piezas) ? datos.piezas : {};
    for (const r of cat.ranuras) {
      if (esMultiple(r)) continue;
      const sel = guardadas[r.id];
      const pieza = esObjeto(sel) && typeof sel.id === 'string' ? porId.get(sel.id) : undefined;
      if (pieza && pieza.ranura === r.id && !estaBloqueadaPieza(conDesbloqueos, pieza)) {
        piezas[r.id] = { id: pieza.id, color: colorSeguro(pieza, sel.color) };
      }
    }

    let extras = base.extras;
    if (esObjeto(datos.extras)) {
      extras = {};
      for (const [id, color] of Object.entries(datos.extras)) {
        const pieza = porId.get(id);
        if (pieza && esMultiple(ranuras.get(pieza.ranura)) && !estaBloqueadaPieza(conDesbloqueos, pieza)) {
          extras[id] = colorSeguro(pieza, color);
        }
      }
    }
    return { piezas, extras, desbloqueadas };
  }

  function guardar(estado, almacen) {
    try {
      almacen.setItem(CLAVE_GUARDADO, serializar(estado));
      return true;
    } catch {
      return false;
    }
  }

  function cargar(cat, almacen) {
    let texto;
    try {
      texto = almacen.getItem(CLAVE_GUARDADO);
    } catch {
      return estadoInicial(cat);
    }
    return texto == null ? estadoInicial(cat) : restaurar(cat, texto);
  }

  const api = { CLAVE_GUARDADO, estadoInicial, elegirPieza, colorearPieza, alternarExtra, desbloquear, estaBloqueada, glow, serializar, restaurar, restaurarDatos, guardar, cargar };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    (global.Juego = global.Juego || {}).estado = api;
  }
})(globalThis);
