const test = require('node:test');
const assert = require('node:assert/strict');
const { nombreColor } = require('../../colores.js');
const { catalogo } = require('../../catalogo.js');

// Cada catálogo de personaje se agrega aquí cuando existe (Tareas 7 a 12).
const CATALOGOS = [catalogo, ...['valeria', 'mateo', 'daniela', 'sebastian', 'jefa', 'senor-fideos'].map((id) => require(`../../personajes/${id}/catalogo.js`).catalogo)];

test('cada color de cada pieza tiene un nombre que se puede leer en voz alta', () => {
  for (const cat of CATALOGOS) {
    for (const p of cat.piezas) {
      for (const c of p.colores || []) {
        const nombre = nombreColor(c);
        assert.equal(typeof nombre, 'string', `${cat.personaje.id} ${p.id} ${c}`);
        assert.ok(nombre.length > 1 && !nombre.includes('#'), `${p.id} ${c}: ${nombre}`);
      }
    }
  }
});

test('nombreColor: "natural" es Natural, no distingue mayúsculas, y un color sin nombre lanza', () => {
  assert.equal(nombreColor('natural'), 'Natural');
  assert.equal(nombreColor('#ffffff'), nombreColor('#FFFFFF'));
  assert.throws(() => nombreColor('#123456'), /color sin nombre/);
});
