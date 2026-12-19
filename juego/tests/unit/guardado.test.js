const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../guardado.js');
const E = require('../../estado.js');
const { catalogo } = require('../../catalogo.js');

const IDS = ['camila', 'valeria', 'daniela', 'jefa', 'mateo', 'sebastian', 'senor-fideos'];
const almacen = (datos = {}) => {
  const m = new Map(Object.entries(datos));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
};
// Un catálogo de otro personaje, mínimo, para probar que no hereda piezas ajenas.
const otro = {
  ...require('./fixture.js'),
  personaje: { id: 'valeria', nombre: 'Valeria' },
};

test('partidaVacia: versión 2, sin looks, sin desbloqueos', () => {
  assert.deepEqual(P.partidaVacia(), { v: 2, personajes: {}, desbloqueados: [], ultimo: null });
  assert.equal(P.CLAVE_PARTIDA, 'glowup-camila:v2');
  assert.equal(P.CLAVE_V1, 'glowup-camila:v1');
});

test('el look de Camila guardado por la versión 1 pasa a la partida nueva (y la clave vieja no se borra)', () => {
  const v1 = E.serializar(E.elegirPieza(catalogo, E.estadoInicial(catalogo), 'trenza'));
  const a = almacen({ [P.CLAVE_V1]: v1 });
  const partida = P.cargarPartida(a, IDS);
  assert.equal(P.lookDe(partida, catalogo).piezas.pelo.id, 'trenza');
  assert.equal(a.m.get(P.CLAVE_V1), v1);
});

test('si ya hay partida v2, manda la v2 y no la v1', () => {
  const v1 = E.serializar(E.elegirPieza(catalogo, E.estadoInicial(catalogo), 'trenza'));
  const conV2 = P.conLook(P.partidaVacia(), 'camila', E.elegirPieza(catalogo, E.estadoInicial(catalogo), 'coleta-alta'));
  const a = almacen({ [P.CLAVE_V1]: v1, [P.CLAVE_PARTIDA]: JSON.stringify(conV2) });
  assert.equal(P.lookDe(P.cargarPartida(a, IDS), catalogo).piezas.pelo.id, 'coleta-alta');
});

test('(Review Focus 1) partida rota o rara: se empieza de cero sin lanzar', () => {
  for (const malo of ['{roto', 'null', '[]', '"texto"', JSON.stringify({ v: 2, personajes: 'no' })]) {
    assert.deepEqual(P.cargarPartida(almacen({ [P.CLAVE_PARTIDA]: malo }), IDS), P.partidaVacia(), malo);
  }
});

test('(Review Focus 1) desbloqueos desconocidos o repetidos y personajes desconocidos se filtran', () => {
  const guardada = { v: 2, personajes: { camila: {}, fantasma: {} }, desbloqueados: ['mateo', 'mateo', 'dragon', 7], ultimo: 'dragon' };
  const p = P.cargarPartida(almacen({ [P.CLAVE_PARTIDA]: JSON.stringify(guardada) }), IDS);
  assert.deepEqual(p.desbloqueados, ['mateo']);
  assert.deepEqual(Object.keys(p.personajes), ['camila']);
  assert.equal(p.ultimo, null);
});

test('(Review Focus 1) un look con piezas de otro personaje vuelve al look de la serie en esas ranuras', () => {
  const deCamila = E.elegirPieza(catalogo, E.estadoInicial(catalogo), 'trenza');
  const p = P.conLook(P.partidaVacia(), 'valeria', deCamila);
  assert.deepEqual(P.lookDe(p, otro), E.estadoInicial(otro));
});

test('lookDe sin nada guardado da el look de la serie', () => {
  assert.deepEqual(P.lookDe(P.partidaVacia(), catalogo), E.estadoInicial(catalogo));
});

test('almacén que falla: cargar da partida vacía y guardar da false', () => {
  const roto = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
  assert.deepEqual(P.cargarPartida(roto, IDS), P.partidaVacia());
  assert.equal(P.guardarPartida(P.partidaVacia(), roto), false);
});

test('guardar y volver a cargar devuelve la misma partida', () => {
  let p = P.conLook(P.partidaVacia(), 'camila', E.elegirPieza(catalogo, E.estadoInicial(catalogo), 'trenza'));
  p = P.desbloquearPersonaje(P.desbloquearPersonaje(p, 'mateo'), 'mateo');
  p = P.conUltimo(p, 'camila');
  const a = almacen();
  assert.equal(P.guardarPartida(p, a), true);
  assert.deepEqual(P.cargarPartida(a, IDS), p);
  assert.deepEqual(p.desbloqueados, ['mateo'], 'desbloquear dos veces deja uno');
});

test('estaDesbloqueado: los libres siempre; los de anuncio solo después de desbloquearlos', () => {
  const p = P.desbloquearPersonaje(P.partidaVacia(), 'mateo');
  assert.equal(P.estaDesbloqueado(P.partidaVacia(), { id: 'valeria', acceso: 'libre' }), true);
  assert.equal(P.estaDesbloqueado(P.partidaVacia(), { id: 'mateo', acceso: 'anuncio' }), false);
  assert.equal(P.estaDesbloqueado(p, { id: 'mateo', acceso: 'anuncio' }), true);
});

test('las funciones no modifican la partida que reciben', () => {
  const p = P.partidaVacia();
  const copia = JSON.stringify(p);
  P.desbloquearPersonaje(p, 'mateo');
  P.conUltimo(p, 'camila');
  P.conLook(p, 'camila', E.estadoInicial(catalogo));
  assert.equal(JSON.stringify(p), copia);
});

test('(M10) restaurar lee la versión: una versión desconocida vuelve al look de la serie', () => {
  const datos = JSON.parse(E.serializar(E.elegirPieza(catalogo, E.estadoInicial(catalogo), 'trenza')));
  assert.equal(E.restaurar(catalogo, JSON.stringify({ ...datos, v: 99 })).piezas.pelo.id, 'mono-lapiz');
  assert.equal(E.restaurarDatos(catalogo, datos).piezas.pelo.id, 'trenza');
});
