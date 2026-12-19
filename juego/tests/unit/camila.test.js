const test = require('node:test');
const assert = require('node:assert/strict');
const { renderizarPersonaje, ORDEN_DIBUJO } = require('../../camila.js');

// Catálogo de mentira: cada pieza deja una marca reconocible en sus capas.
const marca = (id) => `<i id="${id}"/>`;
const pieza = (id, ranura, capas, extra = {}) => ({ id, ranura, nombre: id, colores: null, dibujar: () => capas, ...extra });
const cat = {
  personaje: { id: 'prueba', nombre: 'Prueba' },
  viewBox: '0 0 560 1280',
  fijos: { cuerpo: () => marca('cuerpo-fijo'), manos: () => marca('manos-fijas') },
  ranuras: [
    { id: 'pelo', peso: 50, original: 'pelo-a', recorte: '0 0 1 1' },
    { id: 'extras', peso: 50, original: ['estrella'], recorte: '0 0 1 1' },
  ],
  pestanas: [],
  piezas: [
    pieza('pelo-a', 'pelo', { 'pelo-atras': marca('A-atras'), 'pelo-frente': marca('A-frente') }),
    pieza('pelo-b', 'pelo', { 'pelo-atras': marca('B-atras') }),
    pieza('estrella', 'extras', { extras: marca('estrella') }),
    pieza('lazo', 'extras', { extras: marca('lazo'), ropa: marca('lazo-en-ropa') }),
  ],
};
const estado = (peloId, extras) => ({ piezas: { pelo: { id: peloId, color: null } }, extras, desbloqueadas: [] });
const cuerpoEntre = (svg, capa, siguiente) => svg.slice(svg.indexOf(`data-capa="${capa}"`), svg.indexOf(`data-capa="${siguiente}"`));

test('renderizarPersonaje devuelve un svg de 560×1280', () => {
  const svg = renderizarPersonaje(cat, estado('pelo-a', { estrella: null }));
  assert.ok(svg.startsWith('<svg'));
  assert.match(svg, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /viewBox="0 0 560 1280"/);
  assert.ok(svg.trimEnd().endsWith('</svg>'));
});

test('usa el viewBox y el cuerpo fijo del catálogo, y marca de qué personaje es', () => {
  const otro = { ...cat, personaje: { id: 'valeria', nombre: 'Valeria' }, viewBox: '300 600 480 1097' };
  const svg = renderizarPersonaje(otro, estado('pelo-a', {}));
  assert.match(svg, /viewBox="300 600 480 1097"/);
  assert.match(svg, /data-personaje="valeria"/);
  assert.ok(cuerpoEntre(svg, 'cuerpo', 'zapatos').includes('cuerpo-fijo'));
  assert.ok(cuerpoEntre(svg, 'manos', 'cara').includes('manos-fijas'));
});

test('pasa ctx a cada pieza (por defecto glow 0)', () => {
  const vistos = [];
  const espia = { ...cat, piezas: cat.piezas.map((p) => ({ ...p, dibujar: (c, e, ctx) => (vistos.push(ctx), p.dibujar()) })) };
  renderizarPersonaje(espia, estado('pelo-a', {}), { glow: -40 });
  renderizarPersonaje(espia, estado('pelo-a', {}));
  assert.deepEqual(vistos, [{ glow: -40 }, { glow: 0 }]);
});

test('los grupos van en el orden de dibujo, con el cuerpo y las manos fijos', () => {
  assert.deepEqual(ORDEN_DIBUJO, ['pelo-atras', 'cuerpo', 'zapatos', 'ropa', 'pelo-medio', 'manos', 'mangas', 'cabeza', 'flequillo', 'cara', 'unas', 'pelo-frente', 'lentes', 'extras']);
  const svg = renderizarPersonaje(cat, estado('pelo-a', {}));
  const grupos = [...svg.matchAll(/data-capa="([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(grupos, ORDEN_DIBUJO);
});

test('cada fragmento va dentro del grupo de su capa', () => {
  const svg = renderizarPersonaje(cat, estado('pelo-a', { estrella: null }));
  assert.ok(cuerpoEntre(svg, 'pelo-atras', 'cuerpo').includes('A-atras'));
  assert.ok(cuerpoEntre(svg, 'pelo-frente', 'lentes').includes('A-frente'));
  assert.ok(svg.slice(svg.indexOf('data-capa="extras"')).includes('id="estrella"'));
  assert.ok(!svg.slice(0, svg.indexOf('data-capa="extras"')).includes('id="estrella"'));
});

test('cambiar de pieza cambia lo que se dibuja', () => {
  const svg = renderizarPersonaje(cat, estado('pelo-b', {}));
  assert.ok(svg.includes('B-atras'));
  assert.ok(!svg.includes('A-atras'));
  assert.ok(!svg.includes('A-frente'));
});

test('solo se dibujan los extras activos, y un extra puede aportar a varias capas', () => {
  const sinExtras = renderizarPersonaje(cat, estado('pelo-a', {}));
  assert.ok(!sinExtras.includes('estrella') && !sinExtras.includes('lazo'));
  const conLazo = renderizarPersonaje(cat, estado('pelo-a', { lazo: null }));
  assert.ok(cuerpoEntre(conLazo, 'ropa', 'manos').includes('lazo-en-ropa'));
  assert.ok(conLazo.slice(conLazo.indexOf('data-capa="extras"')).includes('id="lazo"'));
});

test('un id de pieza desconocido en el estado lanza un error claro', () => {
  assert.throws(() => renderizarPersonaje(cat, estado('fantasma', {})), /pieza desconocida/);
});

test('el orden en que se tocaron los extras no cambia el dibujo: se dibujan en el orden del catálogo', () => {
  const a = renderizarPersonaje(cat, estado('pelo-a', { estrella: null, lazo: null }));
  const b = renderizarPersonaje(cat, estado('pelo-a', { lazo: null, estrella: null }));
  assert.equal(a, b);
});

test('la cabeza es un grupo fijo opcional: va encima de la ropa y de las mangas, y debajo de la cara', () => {
  const conCabeza = { ...cat, fijos: { ...cat.fijos, cabeza: () => marca('cabeza-fija') } };
  const svg = renderizarPersonaje(conCabeza, estado('pelo-a', {}));
  assert.ok(cuerpoEntre(svg, 'cabeza', 'cara').includes('cabeza-fija'));
  assert.ok(!cuerpoEntre(renderizarPersonaje(cat, estado('pelo-a', {})), 'cabeza', 'cara').includes('cabeza-fija'), 'sin cabeza fija el grupo va vacío');
});

test('una pieza puede dibujar mangas (encima de las manos y debajo de la cabeza)', () => {
  const conMangas = { ...cat, piezas: cat.piezas.map((p) => (p.id === 'pelo-a' ? { ...p, dibujar: () => ({ mangas: marca('manga') }) } : p)) };
  assert.ok(cuerpoEntre(renderizarPersonaje(conMangas, estado('pelo-a', {})), 'mangas', 'cabeza').includes('manga'));
});

test('con zapatosEncima, los zapatos se dibujan justo después de la ropa (personajes con pantalón de la serie)', () => {
  const svg = renderizarPersonaje({ ...cat, zapatosEncima: true }, estado('pelo-a', {}));
  const grupos = [...svg.matchAll(/data-capa="([a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(grupos.slice(0, 5), ['pelo-atras', 'cuerpo', 'ropa', 'zapatos', 'pelo-medio']);
  assert.equal(grupos.length, ORDEN_DIBUJO.length);
});
