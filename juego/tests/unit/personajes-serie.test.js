// Pruebas comunes de cada personaje copiado de la serie (Tareas 7 a 12: look de la serie y caras).
const { probarCatalogo } = require('./probar-catalogo.js');

const PIELES = { camila: '#E9B590', valeria: '#f1c7a5', mateo: '#a86b45', daniela: '#cd8552', sebastian: '#f5cfaa', jefa: '#c68b59', 'senor-fideos': '#e0a47a' };
const ajenas = (id) => Object.entries(PIELES).filter(([k]) => k !== id).map(([, v]) => v);

probarCatalogo(require('../../personajes/valeria/catalogo.js').catalogo, { pielesAjenas: ajenas('valeria'), accesorios: ['data-flor'] });
probarCatalogo(require('../../personajes/mateo/catalogo.js').catalogo, { pielesAjenas: ajenas('mateo'), accesorios: ['data-reloj'] });
probarCatalogo(require('../../personajes/daniela/catalogo.js').catalogo, { pielesAjenas: ajenas('daniela'), accesorios: ['data-mono-dani'] });
probarCatalogo(require('../../personajes/sebastian/catalogo.js').catalogo, { pielesAjenas: ajenas('sebastian') });
probarCatalogo(require('../../personajes/jefa/catalogo.js').catalogo, { pielesAjenas: ajenas('jefa'), accesorios: ['data-silbato'] });
probarCatalogo(require('../../personajes/senor-fideos/catalogo.js').catalogo, { pielesAjenas: ajenas('senor-fideos'), accesorios: ['data-gorro-papel'] });

// ───────────── revisión jugando (Tarea 19): combinaciones que no deben salir dobles ─────────────
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../estado.js');
const { renderizarPersonaje } = require('../../camila.js');
const IDS = ['valeria', 'mateo', 'daniela', 'sebastian', 'jefa', 'senor-fideos'];
const catDe = (id) => require(`../../personajes/${id}/catalogo.js`).catalogo;
const cuenta = (svg, marca) => (svg.match(new RegExp(`${marca}="1"`, 'g')) || []).length;
const desbloqueado = (cat) => cat.piezas.filter((p) => p.especial).reduce((e, p) => E.desbloquear(cat, e, p.id), E.estadoInicial(cat));

test('nadie lleva dos sombreros: con todos los extras puestos hay un sombrero como mucho', () => {
  for (const id of IDS) {
    const cat = catDe(id);
    const r = cat.ranuras.find((x) => x.id === 'extras');
    let e = desbloqueado(cat);
    for (const p of cat.piezas) if (p.ranura === 'extras' && !r.original.includes(p.id)) e = E.alternarExtra(cat, e, p.id);
    assert.ok(cuenta(renderizarPersonaje(cat, e), 'data-sombrero') <= 1, `${id}: dos sombreros`);
  }
});

test('nadie lleva corbata y corbatín a la vez', () => {
  for (const id of IDS) {
    const cat = catDe(id);
    if (!cat.piezas.some((p) => p.id === 'mono-corbata')) continue;
    for (const ropa of cat.piezas.filter((p) => p.ranura === 'ropa')) {
      const e = E.alternarExtra(cat, E.elegirPieza(cat, desbloqueado(cat), ropa.id), 'mono-corbata');
      const svg = renderizarPersonaje(cat, e);
      assert.ok(cuenta(svg, 'data-corbata') + cuenta(svg, 'data-corbatin') <= 1, `${id} ${ropa.id}: corbata y corbatín`);
    }
  }
});

test('con la botarga puesta, el reloj de Mateo no flota encima del disfraz (su brazo queda adentro)', () => {
  const cat = catDe('mateo');
  const e = E.elegirPieza(cat, desbloqueado(cat), 'botarga');
  assert.equal(cuenta(renderizarPersonaje(cat, e), 'data-reloj'), 0);
  assert.equal(cuenta(renderizarPersonaje(cat, E.estadoInicial(cat)), 'data-reloj'), 1);
});

test('en los personajes de la serie, cambiar solo el color de su pieza de la serie no mueve la barra (eso es solo de Camila)', () => {
  for (const id of IDS) {
    const cat = catDe(id);
    const pelo = cat.piezas.find((p) => p.id === cat.ranuras.find((r) => r.id === 'pelo').original);
    const e = E.colorearPieza(cat, E.estadoInicial(cat), pelo.id, pelo.colores[1]);
    assert.equal(E.glow(cat, e), 0, id);
  }
});
