const test = require('node:test');
const assert = require('node:assert/strict');
const { catalogo, piezasDe, CAPAS } = require('../../catalogo.js');
const { estadoInicial } = require('../../estado.js');
const { elegirPieza, colorearPieza, alternarExtra, glow } = require('../../estado.js');

const ids = (lista) => lista.map((p) => p.id);
// Las piezas de la versión 1 (sin las de glow-down, que se prueban con probarCatalogo).
const deV1 = (lista) => lista.filter((p) => p.rumbo !== 'baja');
const { probarCatalogo } = require('./probar-catalogo.js');

probarCatalogo(catalogo, { especiales: 4, minimosBaja: { pelo: 2, ropa: 2, zapatos: 1, unas: 1, lentes: 1, extras: 4 }, accesorios: ['data-pajarito'] });

test('el catálogo declara de qué personaje es', () => {
  assert.deepEqual(catalogo.personaje, { id: 'camila', nombre: 'Camila' });
});

test('los ids de pieza son únicos', () => {
  const todos = ids(catalogo.piezas);
  assert.equal(new Set(todos).size, todos.length);
});

test('las ocho ranuras existen (la cara pesa 0), con pesos que suman 100 y un recorte para la miniatura', () => {
  assert.deepEqual(catalogo.ranuras.map((r) => r.id), ['pelo', 'ropa', 'zapatos', 'unas', 'lentes', 'ojos', 'cara', 'extras']);
  assert.equal(catalogo.ranuras.find((r) => r.id === 'cara').peso, 0);
  assert.equal(catalogo.ranuras.reduce((suma, r) => suma + r.peso, 0), 100);
  for (const r of catalogo.ranuras) assert.match(r.recorte, /^-?\d+(\.\d+)?( -?\d+(\.\d+)?){3}$/, `recorte de ${r.id}`);
});

test('la pieza original de cada ranura existe y pertenece a esa ranura; solo extras tiene varias', () => {
  for (const r of catalogo.ranuras) {
    const originales = Array.isArray(r.original) ? r.original : [r.original];
    assert.equal(Array.isArray(r.original), r.id === 'extras', `ranura ${r.id}`);
    for (const id of originales) {
      const pieza = catalogo.piezas.find((p) => p.id === id);
      assert.ok(pieza, `no existe la original ${id}`);
      assert.equal(pieza.ranura, r.id);
      assert.ok(!pieza.especial, `la original ${id} no puede ser especial`);
    }
  }
});

test('las originales de la spec: look "antes" de Camila', () => {
  const porRanura = Object.fromEntries(catalogo.ranuras.map((r) => [r.id, r.original]));
  assert.deepEqual(porRanura, {
    pelo: 'mono-lapiz',
    ropa: 'hoodie-nubes',
    zapatos: 'pantufla-conejo',
    unas: 'cortas',
    lentes: 'redondos-cinta',
    ojos: 'ojos',
    cara: 'auto',
    extras: ['pecas', 'ojeras', 'curita', 'pajarito'],
  });
});

test('las pestañas mencionan ranuras que existen y entre todas cubren cada ranura una vez', () => {
  assert.deepEqual(catalogo.pestanas.map((p) => p.id), ['pelo', 'cara', 'ropa', 'unas', 'lentes', 'extras']);
  const usadas = catalogo.pestanas.flatMap((p) => p.ranuras);
  assert.deepEqual([...usadas].sort(), catalogo.ranuras.map((r) => r.id).sort());
});

test('piezasDe devuelve solo las piezas de la ranura pedida, con las originales primero', () => {
  for (const r of catalogo.ranuras) {
    const piezas = piezasDe(catalogo, r.id);
    assert.ok(piezas.length > 0, `ranura ${r.id} sin piezas`);
    assert.ok(piezas.every((p) => p.ranura === r.id));
    const originales = Array.isArray(r.original) ? r.original : [r.original];
    assert.deepEqual(ids(piezas).slice(0, originales.length), originales, `las originales de ${r.id} van primero`);
  }
});

test('toda pieza dibuja solo capas conocidas, con cadenas no vacías, para cada color', () => {
  const estado = estadoInicial(catalogo);
  for (const pieza of catalogo.piezas) {
    for (const color of pieza.colores || [null]) {
      const capas = pieza.dibujar(color, estado);
      assert.ok(Object.keys(capas).length > 0, `${pieza.id} no dibuja nada`);
      for (const [capa, svg] of Object.entries(capas)) {
        assert.ok(CAPAS.includes(capa), `${pieza.id}: capa desconocida ${capa}`);
        assert.equal(typeof svg, 'string');
        assert.ok(svg.length > 0, `${pieza.id}: capa ${capa} vacía`);
      }
    }
  }
});

test('pelo: seis peinados en el orden de la spec, con ondas como única pieza especial', () => {
  const pelo = deV1(piezasDe(catalogo, 'pelo'));
  assert.deepEqual(ids(pelo), ['mono-lapiz', 'suelto-brillante', 'ondas', 'trenza', 'coleta-alta', 'mono-lazo']);
  assert.deepEqual(ids(pelo.filter((p) => p.especial)), ['ondas']);
});

test('pelo: todos los peinados comparten la paleta de 6 colores, con el castaño oscuro de Camila primero', () => {
  const paletas = piezasDe(catalogo, 'pelo').map((p) => p.colores);
  for (const colores of paletas) {
    assert.equal(colores.length, 6);
    assert.equal(colores[0], '#3B2620');
    assert.equal(new Set(colores).size, 6);
    assert.deepEqual(colores, paletas[0]);
  }
});

test('ropa: siete conjuntos en el orden de la spec y zapatos: cuatro, con novia y tacones como únicas especiales', () => {
  assert.deepEqual(ids(deV1(piezasDe(catalogo, 'ropa'))), ['hoodie-nubes', 'pijama-nubes', 'casual', 'deportivo', 'fiesta', 'invitada', 'novia']);
  assert.deepEqual(ids(deV1(piezasDe(catalogo, 'zapatos'))), ['pantufla-conejo', 'tenis', 'sandalias', 'tacones']);
  const especiales = deV1([...piezasDe(catalogo, 'ropa'), ...piezasDe(catalogo, 'zapatos')]).filter((p) => p.especial);
  assert.deepEqual(ids(especiales), ['novia', 'tacones']);
});

test('ropa y zapatos: cada pieza tiene una paleta de 5 o 6 colores distintos y la original conserva su color "antes" primero', () => {
  for (const p of [...piezasDe(catalogo, 'ropa'), ...piezasDe(catalogo, 'zapatos')]) {
    assert.ok(p.colores && p.colores.length >= 5 && p.colores.length <= 6, `${p.id}: paleta de ${p.colores && p.colores.length}`);
    assert.equal(new Set(p.colores).size, p.colores.length, `${p.id}: colores repetidos`);
  }
  assert.equal(catalogo.piezas.find((p) => p.id === 'hoodie-nubes').colores[0], '#8F87A8');
  assert.equal(catalogo.piezas.find((p) => p.id === 'pantufla-conejo').colores[0], '#FF6B6B');
  assert.equal(catalogo.piezas.find((p) => p.id === 'novia').colores[0], '#FFFFFF');
});

test('la ropa dibuja solo en la capa de ropa y los zapatos solo en la de zapatos', () => {
  const estado = estadoInicial(catalogo);
  for (const [ranura, capa] of [['ropa', 'ropa'], ['zapatos', 'zapatos']]) {
    for (const p of piezasDe(catalogo, ranura)) {
      for (const color of p.colores) assert.deepEqual(Object.keys(p.dibujar(color, estado)), [capa], `${p.id} ${color}`);
    }
  }
});

test('uñas: cortas, largas y estrellitas, cada una con 8 colores y "natural" (sin esmalte) primero', () => {
  const unas = deV1(piezasDe(catalogo, 'unas'));
  assert.deepEqual(ids(unas), ['cortas', 'largas', 'estrellitas']);
  for (const p of unas) {
    assert.equal(p.colores.length, 8, `${p.id}: 8 colores`);
    assert.equal(p.colores[0], 'natural');
    assert.equal(new Set(p.colores).size, 8);
  }
});

test('lentes: cinco armazones; todos con paleta de 6 colores y la tinta de Camila primero, salvo "ninguno"', () => {
  const lentes = deV1(piezasDe(catalogo, 'lentes'));
  assert.deepEqual(ids(lentes), ['redondos-cinta', 'ninguno', 'redondos', 'gatito', 'sol']);
  for (const p of lentes) {
    if (p.id === 'ninguno') {
      assert.equal(p.colores, null);
      continue;
    }
    assert.equal(p.colores.length, 6, `${p.id}: 6 colores`);
    assert.equal(p.colores[0], '#1C1410');
    assert.equal(new Set(p.colores).size, 6);
  }
});

test('"ninguno" no dibuja ningún lente y los demás armazones dibujan un par', () => {
  const estado = estadoInicial(catalogo);
  const ninguno = piezasDe(catalogo, 'lentes').find((p) => p.id === 'ninguno');
  assert.ok(!ninguno.dibujar(null, estado).lentes.includes('data-lente'));
  for (const p of piezasDe(catalogo, 'lentes').filter((x) => x.id !== 'ninguno')) {
    const svg = p.dibujar(p.colores[0], estado).lentes;
    assert.equal((svg.match(/data-lente="1"/g) || []).length, 2, `${p.id}: un par de lentes`);
  }
});

test('ojos: una sola pieza con 6 colores, el café de Camila primero', () => {
  const ojos = piezasDe(catalogo, 'ojos');
  assert.deepEqual(ids(ojos), ['ojos']);
  assert.equal(ojos[0].colores.length, 6);
  assert.equal(ojos[0].colores[0], '#4A2F23');
  assert.equal(new Set(ojos[0].colores).size, 6);
});

// ───────────── caras ─────────────
const { renderizarPersonaje } = require('../../camila.js');
const CARAS = ['auto', 'cansada', 'sorprendida', 'enojada', 'dolor', 'fideos', 'sonrisa'];
const cuenta = (svg, marca) => (svg.match(new RegExp(`${marca}="1"`, 'g')) || []).length;
const conCara = (id, colorOjos) => {
  let e = elegirPieza(catalogo, estadoInicial(catalogo), id);
  if (colorOjos) e = colorearPieza(catalogo, e, 'ojos', colorOjos);
  return e;
};

test('cara: Automática y las seis expresiones de la serie, en ese orden', () => {
  assert.deepEqual(ids(piezasDe(catalogo, 'cara')), CARAS);
  assert.deepEqual(catalogo.caraAutomatica, { arriba: 'sonrisa', centro: 'cansada', abajo: 'dolor' });
});

test('cada cara con cada color de ojos dibuja exactamente un par de ojos y una boca', () => {
  for (const id of CARAS) {
    for (const color of piezasDe(catalogo, 'ojos')[0].colores) {
      for (const glow of [-60, 0, 60]) {
        const svg = renderizarPersonaje(catalogo, conCara(id, color), { glow });
        assert.equal(cuenta(svg, 'data-ojos'), 1, `${id} ${color} ${glow}: ojos`);
        assert.equal(cuenta(svg, 'data-boca'), 1, `${id} ${color} ${glow}: boca`);
      }
    }
  }
});

test('Automática sigue a la barra: sonrisa desde +40, dolor desde -40 y cansada en medio', () => {
  const porId = new Map(piezasDe(catalogo, 'cara').map((p) => [p.id, p]));
  const e = estadoInicial(catalogo);
  const igual = (glow, id) => assert.deepEqual(porId.get('auto').dibujar(null, e, { glow }), porId.get(id).dibujar(null, e, { glow }), `glow ${glow}`);
  igual(50, 'sonrisa');
  igual(40, 'sonrisa');
  igual(39, 'cansada');
  igual(0, 'cansada');
  igual(-40, 'dolor');
  igual(-50, 'dolor');
});

test('cambiar de cara no mueve la barra', () => {
  for (const id of CARAS) assert.equal(glow(catalogo, conCara(id)), 0, id);
});

test('el color de ojos elegido se ve en las caras con los ojos abiertos', () => {
  const color = piezasDe(catalogo, 'ojos')[0].colores[3];
  for (const id of ['cansada', 'sorprendida', 'enojada', 'sonrisa']) {
    assert.ok(renderizarPersonaje(catalogo, conCara(id, color)).includes(color), id);
  }
});

// ───────────── glow-down de Camila y los arreglos M3 y M4 ─────────────
test('Camila: piezas de glow-down en cada ranura y la botarga de vaso de fideos', () => {
  const baja = (r) => ids(piezasDe(catalogo, r).filter((p) => p.rumbo === 'baja'));
  assert.equal(baja('pelo').length, 2);
  assert.deepEqual(baja('ropa').length, 3);
  assert.ok(baja('ropa').includes('botarga'));
  assert.equal(baja('zapatos').length, 1);
  assert.equal(baja('unas').length, 1);
  assert.equal(baja('lentes').length, 1);
  assert.deepEqual(baja('extras'), ['barro', 'manchas', 'chicle', 'nido']);
  const e = elegirPieza(catalogo, require('../../estado.js').desbloquear(catalogo, estadoInicial(catalogo), 'botarga'), 'botarga');
  assert.equal(cuenta(renderizarPersonaje(catalogo, e), 'data-botarga'), 1);
});

test('M3: con el peinado "Moño con lazo", el extra "Lazo de pelo" no agrega un segundo lazo', () => {
  const e = alternarExtra(catalogo, elegirPieza(catalogo, estadoInicial(catalogo), 'mono-lazo'), 'lazo');
  assert.equal(cuenta(renderizarPersonaje(catalogo, e), 'data-lazo'), 1);
  assert.equal(cuenta(renderizarPersonaje(catalogo, alternarExtra(catalogo, estadoInicial(catalogo), 'lazo')), 'data-lazo'), 1);
});

test('M4: con el gorro, ni el moño ni el lápiz se asoman y el pajarito se pasa al hombro', () => {
  const lugar = (svg) => (svg.match(/data-pajarito="1" data-lugar="([a-z]+)"/) || [])[1];
  const sin = renderizarPersonaje(catalogo, estadoInicial(catalogo));
  assert.equal(cuenta(sin, 'data-mono'), 1);
  assert.equal(cuenta(sin, 'data-lapiz'), 1);
  assert.equal(lugar(sin), 'mono');
  const con = renderizarPersonaje(catalogo, alternarExtra(catalogo, estadoInicial(catalogo), 'gorro'));
  assert.equal(cuenta(con, 'data-mono'), 0);
  assert.equal(cuenta(con, 'data-lapiz'), 0);
  assert.equal(lugar(con), 'hombro');
  const lazoConGorro = renderizarPersonaje(catalogo, alternarExtra(catalogo, elegirPieza(catalogo, estadoInicial(catalogo), 'mono-lazo'), 'gorro'));
  assert.equal(cuenta(lazoConGorro, 'data-mono'), 0);
});

test('cada pieza de uñas dibuja diez uñas en la capa de uñas', () => {
  const estado = estadoInicial(catalogo);
  for (const p of piezasDe(catalogo, 'unas')) {
    for (const color of p.colores) {
      const capas = p.dibujar(color, estado);
      assert.deepEqual(Object.keys(capas), ['unas'], `${p.id} ${color}`);
      assert.equal((capas.unas.match(/data-una="1"/g) || []).length, 10, `${p.id} ${color}: diez uñas`);
    }
  }
});

test('extras: ocho piezas con las cuatro del "antes" primero, y paletas (aretes: 3 colores; collar, lazo y gorro: 6)', () => {
  const extras = deV1(piezasDe(catalogo, 'extras'));
  assert.deepEqual(ids(extras), ['pecas', 'ojeras', 'curita', 'pajarito', 'aretes', 'collar', 'lazo', 'gorro']);
  assert.deepEqual(extras.find((p) => p.id === 'aretes').colores, ['#F2B705', '#C0C0C8', '#FF8FAB']);
  for (const id of ['collar', 'lazo', 'gorro']) {
    const colores = extras.find((p) => p.id === id).colores;
    assert.equal(colores.length, 6, id);
    assert.equal(new Set(colores).size, 6, id);
  }
});

test('el catálogo completo: 53 piezas y solo botarga, ondas, novia y tacones son especiales', () => {
  assert.equal(catalogo.piezas.length, 6 + 7 + 4 + 3 + 5 + 1 + 7 + 8 + 12);
  assert.deepEqual(ids(catalogo.piezas.filter((p) => p.especial)).sort(), ['botarga', 'novia', 'ondas', 'tacones']);
});

test('se llega al 100 % sin desbloquear ninguna pieza especial', () => {
  let estado = estadoInicial(catalogo);
  for (const r of catalogo.ranuras) {
    if (r.id === 'extras') continue;
    if (r.id === 'ojos') {
      estado = colorearPieza(catalogo, estado, 'ojos', piezasDe(catalogo, 'ojos')[0].colores[1]);
      continue;
    }
    const alternativa = piezasDe(catalogo, r.id).find((p) => p.id !== r.original && !p.especial && p.rumbo !== 'baja');
    assert.ok(alternativa, `la ranura ${r.id} necesita una alternativa que no sea especial`);
    estado = elegirPieza(catalogo, estado, alternativa.id);
  }
  estado = alternarExtra(catalogo, estado, 'lazo');
  assert.equal(glow(catalogo, estado), 100);
  assert.deepEqual(estado.desbloqueadas, []);
});

test('los extras dibujan solo en la capa de extras (salvo pecas y ojeras, que van en la cara)', () => {
  const estado = estadoInicial(catalogo);
  for (const p of piezasDe(catalogo, 'extras')) {
    const esperado = p.id === 'pecas' || p.id === 'ojeras' ? ['cara'] : ['extras'];
    for (const color of p.colores || [null]) assert.deepEqual(Object.keys(p.dibujar(color, estado)), esperado, `${p.id} ${color}`);
  }
});

test('ninguna pieza usa referencias internas (url(#…), defs, degradados): dejan de funcionar cuando el primer dibujo con ese id está en una pantalla oculta', () => {
  const estado = estadoInicial(catalogo);
  for (const pieza of catalogo.piezas) {
    for (const color of pieza.colores || [null]) {
      for (const [capa, svg] of Object.entries(pieza.dibujar(color, estado))) {
        assert.ok(!/url\(#|<defs|<linearGradient|<radialGradient|<clipPath|<pattern|<mask/.test(svg), `${pieza.id} ${color} (${capa}) usa referencias internas`);
      }
    }
  }
});
