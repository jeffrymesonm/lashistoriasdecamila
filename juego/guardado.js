// guardado.js — la partida: el look de cada personaje, los personajes desbloqueados y el último elegido.
// Lógica pura (no toca el DOM). Pasa a este formato el look de Camila que guardó la versión 1.
(function (global) {
  'use strict';
  const E = typeof require === 'function' ? require('./estado.js') : global.Juego.estado;

  const CLAVE_PARTIDA = 'glowup-camila:v2';
  const CLAVE_V1 = 'glowup-camila:v1';
  const VERSION = 2;

  const esObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  const partidaVacia = () => ({ v: VERSION, personajes: {}, desbloqueados: [], ultimo: null });

  function leer(almacen, clave) {
    try {
      return almacen.getItem(clave);
    } catch {
      return null;
    }
  }
  function parsear(texto) {
    try {
      return JSON.parse(texto);
    } catch {
      return undefined;
    }
  }

  // Nunca lanza. idsValidos: los personajes del registro (lo demás se descarta).
  function cargarPartida(almacen, idsValidos) {
    const texto = leer(almacen, CLAVE_PARTIDA);
    if (texto == null) {
      const v1 = parsear(leer(almacen, CLAVE_V1));
      return esObjeto(v1) ? { ...partidaVacia(), personajes: { camila: v1 } } : partidaVacia();
    }
    const datos = parsear(texto);
    if (!esObjeto(datos) || datos.v !== VERSION || !esObjeto(datos.personajes)) return partidaVacia();
    const personajes = {};
    for (const [id, look] of Object.entries(datos.personajes)) if (idsValidos.includes(id) && esObjeto(look)) personajes[id] = look;
    const desbloqueados = (Array.isArray(datos.desbloqueados) ? datos.desbloqueados : []).filter(
      (id, i, todos) => typeof id === 'string' && idsValidos.includes(id) && todos.indexOf(id) === i,
    );
    const ultimo = idsValidos.includes(datos.ultimo) ? datos.ultimo : null;
    return { v: VERSION, personajes, desbloqueados, ultimo };
  }

  function guardarPartida(partida, almacen) {
    try {
      almacen.setItem(CLAVE_PARTIDA, JSON.stringify(partida));
      return true;
    } catch {
      return false;
    }
  }

  // El look guardado de este personaje, validado contra su catálogo (piezas ajenas o rotas vuelven a la serie).
  function lookDe(partida, cat) {
    const datos = partida.personajes[cat.personaje.id];
    return datos === undefined ? E.estadoInicial(cat) : E.restaurarDatos(cat, datos);
  }

  const conLook = (partida, personajeId, estado) => ({
    ...partida,
    personajes: { ...partida.personajes, [personajeId]: JSON.parse(E.serializar(estado)) },
  });

  const desbloquearPersonaje = (partida, id) =>
    partida.desbloqueados.includes(id) ? partida : { ...partida, desbloqueados: [...partida.desbloqueados, id] };

  const estaDesbloqueado = (partida, registro) => registro.acceso === 'libre' || partida.desbloqueados.includes(registro.id);

  const conUltimo = (partida, id) => ({ ...partida, ultimo: id });

  const api = { CLAVE_PARTIDA, CLAVE_V1, partidaVacia, cargarPartida, guardarPartida, lookDe, conLook, desbloquearPersonaje, estaDesbloqueado, conUltimo };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    (global.Juego = global.Juego || {}).guardado = api;
  }
})(globalThis);
