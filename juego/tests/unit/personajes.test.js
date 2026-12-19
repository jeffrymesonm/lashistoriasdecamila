const test = require('node:test');
const assert = require('node:assert/strict');
const { PERSONAJES, crearCargador } = require('../../personajes.js');
const { tarjetas } = require('../../seleccion.js');
const { catalogo } = require('../../catalogo.js');

test('el registro: los 7 personajes en orden, con su acceso y sus archivos', () => {
  assert.deepEqual(PERSONAJES.map((p) => [p.id, p.nombre, p.acceso]), [
    ['camila', 'Camila', 'libre'],
    ['valeria', 'Valeria', 'libre'],
    ['daniela', 'Daniela', 'libre'],
    ['jefa', 'La jefa', 'libre'],
    ['mateo', 'Mateo', 'anuncio'],
    ['sebastian', 'Sebastián', 'anuncio'],
    ['senor-fideos', 'Señor de los fideos', 'anuncio'],
  ]);
  assert.deepEqual(PERSONAJES[0].archivos, []);
  for (const p of PERSONAJES.slice(1)) {
    assert.deepEqual(p.archivos, ['base.js', 'piezas.js', 'catalogo.js'].map((f) => `personajes/${p.id}/${f}`));
  }
});

// Documento falso: guarda los <script> que se agregan; la prueba decide si cargan o fallan.
function docFalso() {
  const scripts = [];
  return {
    scripts,
    createElement: () => ({}),
    head: { appendChild: (el) => scripts.push(el) },
  };
}
const cargar = (el) => el.onload && el.onload();
const fallar = (el) => el.onerror && el.onerror(new Error('404'));
const esperar = () => new Promise((r) => setImmediate(r));

test('cargarPersonaje("camila") da el catálogo de Camila sin agregar scripts', async () => {
  const doc = docFalso();
  const { cargarPersonaje } = crearCargador({ doc, catalogos: {} });
  assert.equal(await cargarPersonaje('camila'), catalogo);
  assert.equal(doc.scripts.length, 0);
});

test('los archivos de un personaje se cargan en orden y una sola vez aunque se pida dos veces', async () => {
  const doc = docFalso();
  const catalogos = {};
  const { cargarPersonaje } = crearCargador({ doc, catalogos });
  const a = cargarPersonaje('valeria');
  const b = cargarPersonaje('valeria');
  await esperar();
  assert.equal(doc.scripts.length, 1, 'uno a la vez, en orden');
  assert.equal(doc.scripts[0].src, 'personajes/valeria/base.js');
  cargar(doc.scripts[0]);
  await esperar();
  cargar(doc.scripts[1]);
  await esperar();
  assert.equal(doc.scripts[2].src, 'personajes/valeria/catalogo.js');
  catalogos.valeria = { personaje: { id: 'valeria' } };
  cargar(doc.scripts[2]);
  assert.equal(await a, catalogos.valeria);
  assert.equal(await b, catalogos.valeria);
  assert.equal(doc.scripts.length, 3);
  assert.equal(await cargarPersonaje('valeria'), catalogos.valeria, 'ya cargado: no agrega más scripts');
  assert.equal(doc.scripts.length, 3);
});

test('si un archivo falla, rechaza con "no cargó" y una segunda llamada vuelve a intentar', async () => {
  const doc = docFalso();
  const { cargarPersonaje } = crearCargador({ doc, catalogos: {}, esperaMs: 50 });
  const intento = cargarPersonaje('mateo');
  await esperar();
  fallar(doc.scripts[0]);
  await assert.rejects(intento, /no cargó/);
  cargarPersonaje('mateo').catch(() => {});
  await esperar();
  assert.equal(doc.scripts.length, 2, 'reintenta');
});

test('si los archivos cargan pero no registran el catálogo, también rechaza', async () => {
  const doc = docFalso();
  const { cargarPersonaje } = crearCargador({ doc, catalogos: {} });
  const intento = cargarPersonaje('jefa');
  for (let i = 0; i < 3; i++) {
    await esperar();
    cargar(doc.scripts[i]);
  }
  await assert.rejects(intento, /no cargó/);
});

test('un id desconocido rechaza', async () => {
  const { cargarPersonaje } = crearCargador({ doc: docFalso(), catalogos: {} });
  await assert.rejects(cargarPersonaje('dragon'), /personaje desconocido/);
});

test('tarjetas: una por personaje, con candado solo en los que faltan por desbloquear', () => {
  const html = tarjetas(PERSONAJES, { desbloqueado: (p) => p.acceso === 'libre', estadoDe: () => null, retrato: () => null });
  const ids = [...html.matchAll(/data-personaje="([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, PERSONAJES.map((p) => p.id));
  const conCandado = [...html.matchAll(/data-personaje="([a-z-]+)" data-candado="1"/g)].map((m) => m[1]);
  assert.deepEqual(conCandado, ['mateo', 'sebastian', 'senor-fideos']);
  assert.match(html, /aria-label="Mateo \(con anuncio\)"/);
});

test('tarjetas: "Cargando…" en la que carga y el retrato cuando lo hay (si no, la inicial)', () => {
  const html = tarjetas(PERSONAJES.slice(0, 2), {
    desbloqueado: () => true,
    estadoDe: (id) => (id === 'valeria' ? 'cargando' : null),
    retrato: (id) => (id === 'camila' ? '<svg data-retrato="camila"></svg>' : null),
  });
  assert.match(html, /data-retrato="camila"/);
  assert.match(html, /class="inicial"[^>]*>V</);
  assert.match(html, /Cargando…/);
});

test('si un archivo no responde, se rinde al tiempo límite, quita el script y deja reintentar', async () => {
  const doc = docFalso();
  doc.head.removeChild = (el) => doc.scripts.splice(doc.scripts.indexOf(el), 1);
  const { cargarPersonaje } = crearCargador({ doc, catalogos: {}, esperaMs: 30 });
  await assert.rejects(cargarPersonaje('valeria'), /no cargó/);
  assert.equal(doc.scripts.length, 0, 'el script colgado se quita');
  cargarPersonaje('valeria').catch(() => {});
  await esperar();
  assert.equal(doc.scripts.length, 1, 'se puede reintentar');
});

test('un archivo que falla se quita de la página', async () => {
  const doc = docFalso();
  doc.head.removeChild = (el) => doc.scripts.splice(doc.scripts.indexOf(el), 1);
  const { cargarPersonaje } = crearCargador({ doc, catalogos: {} });
  const intento = cargarPersonaje('mateo');
  await esperar();
  fallar(doc.scripts[0]);
  await assert.rejects(intento, /no cargó/);
  assert.equal(doc.scripts.length, 0);
});
