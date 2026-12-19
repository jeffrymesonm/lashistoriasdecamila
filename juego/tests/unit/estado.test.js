const test = require('node:test');
const assert = require('node:assert/strict');
const cat = require('./fixture.js');
const E = require('../../estado.js');

const inicial = () => E.estadoInicial(cat);
const foto = (x) => JSON.stringify(x);

test('estadoInicial deja cada ranura en su pieza original con su primer color y glow en 0', () => {
  const e = inicial();
  assert.deepEqual(e.piezas.pelo, { id: 'p-orig', color: '#111111' });
  assert.deepEqual(e.piezas.zapatos, { id: 'z-orig', color: null });
  assert.deepEqual(e.extras, { pecas: null });
  assert.deepEqual(e.desbloqueadas, []);
  assert.equal(E.glow(cat, e), 0);
});

// Wbaja del fixture: pelo 20 + ropa 20 + extras 15 = 55 (las ranuras que tienen alguna pieza 'baja')
test('glow con una pieza de glow-down es negativo en proporción a las ranuras que pueden bajar', () => {
  assert.equal(E.glow(cat, E.elegirPieza(cat, inicial(), 'p-baja')), -36);
});

test('glow compensa: subir el pelo y bajar la ropa queda cerca del centro', () => {
  const e = E.elegirPieza(cat, E.elegirPieza(cat, inicial(), 'p-alt'), 'r-baja');
  assert.equal(E.glow(cat, e), -16);
});

test('glow llega a -100 solo con piezas de glow-down no especiales', () => {
  let e = E.elegirPieza(cat, E.elegirPieza(cat, inicial(), 'p-baja'), 'r-baja');
  e = E.alternarExtra(cat, e, 'barro');
  assert.equal(E.glow(cat, e), -100);
});

test('en extras, un extra de glow-up y uno de glow-down se anulan', () => {
  const e = E.alternarExtra(cat, E.alternarExtra(cat, inicial(), 'lazo'), 'barro');
  assert.equal(E.glow(cat, e), 0);
});

test('quitar un extra original sin alQuitar no mueve la barra', () => {
  const sinPecas = { ...cat, piezas: cat.piezas.map((p) => (p.id === 'pecas' ? { ...p, alQuitar: undefined } : p)) };
  assert.equal(E.glow(sinPecas, E.alternarExtra(sinPecas, E.estadoInicial(sinPecas), 'pecas')), 0);
});

test('elegirPieza cambia la ranura y no modifica el estado anterior', () => {
  const antes = inicial();
  const copia = foto(antes);
  const despues = E.elegirPieza(cat, antes, 'p-alt');
  assert.equal(despues.piezas.pelo.id, 'p-alt');
  assert.equal(foto(antes), copia);
});

test('elegirPieza usa el primer color por defecto y acepta un color de la paleta', () => {
  assert.equal(E.elegirPieza(cat, inicial(), 'p-alt').piezas.pelo.color, '#111111');
  assert.equal(E.elegirPieza(cat, inicial(), 'p-alt', '#222222').piezas.pelo.color, '#222222');
});

test('elegirPieza rechaza pieza desconocida, color fuera de la paleta y extras', () => {
  assert.throws(() => E.elegirPieza(cat, inicial(), 'no-existe'), /pieza desconocida/);
  assert.throws(() => E.elegirPieza(cat, inicial(), 'p-alt', '#999999'), /color invalido/);
  assert.throws(() => E.elegirPieza(cat, inicial(), 'z-alt', '#111111'), /color invalido/);
  assert.throws(() => E.elegirPieza(cat, inicial(), 'lazo'), /extra/);
});

test('glow suma el peso de cada ranura distinta al "antes"', () => {
  const soloPelo = E.elegirPieza(cat, inicial(), 'p-alt');
  assert.equal(E.glow(cat, soloPelo), 20);
  assert.equal(E.glow(cat, E.elegirPieza(cat, soloPelo, 'r-alt')), 40);
});

test('volver a la pieza original resta', () => {
  const e = E.elegirPieza(cat, E.elegirPieza(cat, inicial(), 'p-alt'), 'p-orig');
  assert.equal(E.glow(cat, e), 0);
});

test('cambiar solo el color de la pieza original sí cuenta', () => {
  assert.equal(E.glow(cat, E.colorearPieza(cat, inicial(), 'p-orig', '#222222')), 20);
});

test('con todas las ranuras cambiadas y sin piezas especiales, glow es 100', () => {
  let e = inicial();
  for (const id of ['p-alt', 'r-alt', 'z-alt', 'u-alt', 'l-alt']) e = E.elegirPieza(cat, e, id);
  e = E.colorearPieza(cat, e, 'o-orig', '#0066ff');
  e = E.alternarExtra(cat, e, 'lazo');
  assert.equal(E.glow(cat, e), 100);
  assert.deepEqual(e.desbloqueadas, []);
});

test('una pieza especial bloqueada no se puede elegir; tras desbloquear sí', () => {
  assert.equal(E.estaBloqueada(cat, inicial(), 'r-vip'), true);
  assert.throws(() => E.elegirPieza(cat, inicial(), 'r-vip'), /pieza bloqueada/);
  const e = E.desbloquear(cat, inicial(), 'r-vip');
  assert.equal(E.estaBloqueada(cat, e, 'r-vip'), false);
  assert.equal(E.elegirPieza(cat, e, 'r-vip').piezas.ropa.id, 'r-vip');
});

test('desbloquear dos veces deja un solo id y rechaza piezas que no son especiales', () => {
  const e = E.desbloquear(cat, E.desbloquear(cat, inicial(), 'r-vip'), 'r-vip');
  assert.deepEqual(e.desbloqueadas, ['r-vip']);
  assert.throws(() => E.desbloquear(cat, inicial(), 'p-alt'), /especial/);
});

test('alternarExtra agrega y quita, y glow refleja que el conjunto difiere del original', () => {
  const conLazo = E.alternarExtra(cat, inicial(), 'lazo');
  assert.deepEqual(conLazo.extras, { pecas: null, lazo: '#ff00ff' });
  assert.equal(E.glow(cat, conLazo), 15);
  assert.equal(E.glow(cat, E.alternarExtra(cat, conLazo, 'lazo')), 0);
  const sinPecas = E.alternarExtra(cat, inicial(), 'pecas');
  assert.deepEqual(sinPecas.extras, {});
  assert.equal(E.glow(cat, sinPecas), 15);
  assert.equal(E.glow(cat, E.alternarExtra(cat, conLazo, 'pecas')), 15);
});

test('colorearPieza pinta un extra activo y rechaza una pieza que no está elegida', () => {
  const e = E.colorearPieza(cat, E.alternarExtra(cat, inicial(), 'lazo'), 'lazo', '#00ffff');
  assert.equal(e.extras.lazo, '#00ffff');
  assert.throws(() => E.colorearPieza(cat, inicial(), 'p-alt', '#222222'), /pieza no elegida/);
  assert.throws(() => E.colorearPieza(cat, inicial(), 'lazo', '#00ffff'), /pieza no elegida/);
});

test('alternarExtra rechaza una pieza que no es un extra', () => {
  assert.throws(() => E.alternarExtra(cat, inicial(), 'p-alt'), /extra/);
});

test('restaurar devuelve el estado inicial con JSON roto o con valores que no son un estado', () => {
  for (const texto of ['{roto', 'null', '42', '"hola"', '[]', '']) {
    assert.deepEqual(E.restaurar(cat, texto), inicial(), `texto: ${texto}`);
  }
});

test('restaurar: un id desconocido manda solo esa ranura a su original y conserva las demás', () => {
  const guardado = foto({ piezas: { pelo: { id: 'fantasma', color: '#111111' }, ropa: { id: 'r-alt', color: '#aaaaaa' } }, extras: { pecas: null }, desbloqueadas: [] });
  const e = E.restaurar(cat, guardado);
  assert.deepEqual(e.piezas.pelo, { id: 'p-orig', color: '#111111' });
  assert.equal(e.piezas.ropa.id, 'r-alt');
});

test('restaurar: una pieza especial elegida pero no desbloqueada vuelve a la original', () => {
  const guardado = foto({ piezas: { ropa: { id: 'r-vip', color: '#ffffff' } }, extras: { pecas: null }, desbloqueadas: [] });
  assert.equal(E.restaurar(cat, guardado).piezas.ropa.id, 'r-orig');
  const conDesbloqueo = foto({ piezas: { ropa: { id: 'r-vip', color: '#ffffff' } }, extras: { pecas: null }, desbloqueadas: ['r-vip'] });
  assert.equal(E.restaurar(cat, conDesbloqueo).piezas.ropa.id, 'r-vip');
});

test('restaurar: un color fuera de la paleta usa el primero, y los desbloqueos desconocidos se descartan', () => {
  const guardado = foto({ piezas: { pelo: { id: 'p-alt', color: '#abcdef' } }, extras: {}, desbloqueadas: ['r-vip', 'fantasma', 'p-alt'] });
  const e = E.restaurar(cat, guardado);
  assert.deepEqual(e.piezas.pelo, { id: 'p-alt', color: '#111111' });
  assert.deepEqual(e.desbloqueadas, ['r-vip']);
  assert.deepEqual(e.extras, {});
});

test('restaurar: los extras desconocidos o que no son extras se ignoran', () => {
  const guardado = foto({ piezas: {}, extras: { fantasma: null, 'p-alt': null, lazo: '#00ffff' }, desbloqueadas: [] });
  assert.deepEqual(E.restaurar(cat, guardado).extras, { lazo: '#00ffff' });
});

test('serializar y restaurar devuelven un estado igual', () => {
  let e = E.desbloquear(cat, inicial(), 'r-vip');
  e = E.elegirPieza(cat, e, 'r-vip');
  e = E.alternarExtra(cat, e, 'lazo');
  assert.deepEqual(E.restaurar(cat, E.serializar(e)), e);
});

const almacenEnMemoria = () => {
  const datos = new Map();
  return { getItem: (k) => (datos.has(k) ? datos.get(k) : null), setItem: (k, v) => datos.set(k, v) };
};

test('guardar y cargar con un almacén en memoria devuelven el mismo estado', () => {
  const almacen = almacenEnMemoria();
  const e = E.elegirPieza(cat, inicial(), 'p-alt', '#222222');
  assert.equal(E.guardar(e, almacen), true);
  assert.equal(E.CLAVE_GUARDADO, 'glowup-camila:v1');
  assert.deepEqual(E.cargar(cat, almacen), e);
});

test('cargar sin nada guardado devuelve el estado inicial', () => {
  assert.deepEqual(E.cargar(cat, almacenEnMemoria()), inicial());
});

test('guardar devuelve false si el almacén lanza, y cargar devuelve el inicial si getItem lanza', () => {
  const roto = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
  assert.equal(E.guardar(inicial(), roto), false);
  assert.deepEqual(E.cargar(cat, roto), inicial());
});
