// probar-catalogo.js — pruebas comunes a todos los catálogos de personajes (Camila y los demás).
// Uso: probarCatalogo(cat, { soloSerie, especiales, minimosBaja, minimosSube, pielesAjenas, accesorios })
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../estado.js');
const { renderizarPersonaje } = require('../../camila.js');

const PROHIBIDO = /<defs|<linearGradient|<radialGradient|<clipPath|<mask|<pattern|<filter|url\(#|<use[\s>]|<text[\s>]|mix-blend-mode|<script/;
const MINIMOS_BAJA = { pelo: 2, ropa: 2, zapatos: 1, extras: 4 };
const MINIMOS_SUBE = { pelo: 2, ropa: 2, zapatos: 1, extras: 3 };

const cuenta = (svg, marca) => (svg.match(new RegExp(`${marca}="1"`, 'g')) || []).length;
const piezasDe = (cat, ranura) => cat.piezas.filter((p) => p.ranura === ranura);
const esMultiple = (r) => Array.isArray(r.original);

// Elige en cada ranura con peso una pieza libre con el rumbo pedido (en extras, los activa todos).
function llevarA(cat, rumbo) {
  let e = E.estadoInicial(cat);
  for (const r of cat.ranuras) {
    if (!(r.peso > 0)) continue;
    const candidatas = piezasDe(cat, r.id).filter((p) => p.rumbo === rumbo && !p.especial);
    if (esMultiple(r)) {
      for (const p of candidatas) if (!Object.hasOwn(e.extras, p.id)) e = E.alternarExtra(cat, e, p.id);
      if (rumbo === 'sube') for (const id of r.original) if (piezasDe(cat, r.id).find((p) => p.id === id).alQuitar === 'sube') e = E.alternarExtra(cat, e, id);
    } else if (candidatas.length) {
      e = E.elegirPieza(cat, e, candidatas[0].id);
    } else if (rumbo === 'sube') {
      const original = piezasDe(cat, r.id).find((p) => p.id === r.original);
      if (original.colores && original.colores.length > 1) e = E.colorearPieza(cat, e, original.id, original.colores[1]);
    }
  }
  return e;
}

function probarCatalogo(cat, opciones = {}) {
  const nombre = cat.personaje.id;
  const { soloSerie = false, pielesAjenas = [], accesorios = [] } = opciones;

  test(`${nombre}: ids únicos, originales que existen, no son especiales y no tienen rumbo`, () => {
    const ids = cat.piezas.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const r of cat.ranuras) {
      for (const id of esMultiple(r) ? r.original : [r.original]) {
        const p = cat.piezas.find((x) => x.id === id);
        assert.ok(p, `${r.id}: falta la original ${id}`);
        assert.equal(p.ranura, r.id);
        assert.ok(!p.especial && !p.rumbo, `${id} es la de la serie: ni especial ni con rumbo`);
      }
    }
    for (const p of cat.piezas) assert.ok([undefined, 'sube', 'baja'].includes(p.rumbo), `${p.id}: rumbo ${p.rumbo}`);
  });

  test(`${nombre}: viewBox con la proporción 560:1280, cara Automática y la cara no pesa`, () => {
    const [, , w, h] = cat.viewBox.split(' ').map(Number);
    assert.ok(Math.abs(w / h - 560 / 1280) < 0.01 * (560 / 1280), `viewBox ${cat.viewBox}`);
    const cara = cat.ranuras.find((r) => r.id === 'cara');
    assert.ok(cara && cara.peso === 0 && cara.original === 'auto');
    for (const id of Object.values(cat.caraAutomatica)) assert.ok(cat.piezas.some((p) => p.id === id && p.ranura === 'cara'), id);
    assert.equal(E.glow(cat, E.estadoInicial(cat)), 0);
  });

  test(`${nombre}: ningún dibujo usa lo prohibido, y cada cara tiene un par de ojos y una boca`, () => {
    const base = E.estadoInicial(cat);
    for (const p of cat.piezas) {
      for (const color of p.colores || [null]) {
        for (const glow of [-60, 0, 60]) {
          for (const svg of Object.values(p.dibujar(color, base, { glow }))) assert.doesNotMatch(svg, PROHIBIDO, `${p.id} ${color}`);
        }
      }
    }
    for (const p of piezasDe(cat, 'cara')) {
      const svg = renderizarPersonaje(cat, E.elegirPieza(cat, base, p.id), { glow: 0 });
      assert.equal(cuenta(svg, 'data-ojos'), 1, `${p.id}: ojos`);
      assert.equal(cuenta(svg, 'data-boca'), 1, `${p.id}: boca`);
    }
    for (const marca of accesorios) assert.equal(cuenta(renderizarPersonaje(cat, base), marca), 1, `${marca} una vez`);
  });

  test(`${nombre}: ninguna pieza pinta con la piel de otro personaje`, () => {
    const base = E.estadoInicial(cat);
    for (const p of cat.piezas) {
      for (const color of p.colores || [null]) {
        const svg = Object.values(p.dibujar(color, base, { glow: 0 })).join('').toLowerCase();
        for (const piel of pielesAjenas) assert.ok(!svg.includes(`fill="${piel.toLowerCase()}"`), `${p.id} usa la piel ${piel}`);
      }
    }
  });

  if (soloSerie) return;

  test(`${nombre}: mínimos de piezas de glow-up y de glow-down por ranura`, () => {
    for (const [tabla, rumbo] of [[opciones.minimosBaja || MINIMOS_BAJA, 'baja'], [opciones.minimosSube || MINIMOS_SUBE, 'sube']]) {
      for (const [ranura, minimo] of Object.entries(tabla)) {
        const n = piezasDe(cat, ranura).filter((p) => p.rumbo === rumbo && !p.especial).length;
        assert.ok(n >= minimo, `${ranura}: ${n} piezas '${rumbo}' (mínimo ${minimo})`);
      }
    }
  });

  test(`${nombre}: la botarga es especial, de ropa y de glow-down; especiales en su número`, () => {
    const botarga = cat.piezas.find((p) => p.id === 'botarga');
    assert.ok(botarga, 'falta la botarga');
    assert.equal(botarga.ranura, 'ropa');
    assert.equal(botarga.rumbo, 'baja');
    assert.ok(botarga.especial);
    const n = cat.piezas.filter((p) => p.especial).length;
    if (opciones.especiales) assert.equal(n, opciones.especiales);
    else assert.ok(n >= 1 && n <= 2, `${n} especiales`);
  });

  test(`${nombre}: se llega a +100 y a -100 sin piezas especiales`, () => {
    const arriba = llevarA(cat, 'sube');
    const abajo = llevarA(cat, 'baja');
    assert.equal(E.glow(cat, arriba), 100);
    assert.equal(E.glow(cat, abajo), -100);
    assert.deepEqual(arriba.desbloqueadas, []);
    assert.deepEqual(abajo.desbloqueadas, []);
  });

  test(`${nombre}: quitar un accesorio de la serie sin alQuitar no mueve la barra`, () => {
    const r = cat.ranuras.find(esMultiple);
    for (const id of r.original) {
      const p = cat.piezas.find((x) => x.id === id);
      if (p.alQuitar) continue;
      assert.equal(E.glow(cat, E.alternarExtra(cat, E.estadoInicial(cat), id)), 0, id);
    }
  });
}

module.exports = { probarCatalogo, PROHIBIDO, cuenta, llevarA };
