const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../../piezas/desastre.js');
const { PROHIBIDO } = require('./probar-catalogo.js');

const CAJA = { x: 100, y: 600, w: 360, h: 500 };

test('los ayudantes de desastre devuelven SVG sin nada prohibido', () => {
  const salidas = [D.barro(CAJA), D.manchas(CAJA), D.chicle(CAJA), D.nido({ cx: 280, cy: 388, rx: 160, ry: 168 })];
  for (const tipo of ['fideos', 'fideo', 'tenis']) salidas.push(D.botarga(tipo, CAJA));
  for (const svg of salidas) {
    assert.ok(svg.length > 50);
    assert.doesNotMatch(svg, PROHIBIDO);
  }
});

test('botarga: cada tipo lleva su marca y un tipo desconocido lanza', () => {
  for (const tipo of ['fideos', 'fideo', 'tenis']) assert.match(D.botarga(tipo, CAJA), /data-botarga="1"/);
  assert.throws(() => D.botarga('dragon', CAJA), /botarga desconocida/);
});

test('los dibujos se quedan dentro de su caja (con margen para el contorno)', () => {
  const numeros = (svg) => [...svg.matchAll(/\s(?:cx|x)="(-?[\d.]+)"/g)].map((m) => Number(m[1]));
  for (const svg of [D.barro(CAJA), D.manchas(CAJA), D.chicle(CAJA)]) {
    for (const x of numeros(svg)) assert.ok(x >= CAJA.x - 40 && x <= CAJA.x + CAJA.w + 40, `x=${x}`);
  }
});
