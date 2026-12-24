// Las reglas de los tres juegos, sin navegador.  node --test juegos/tests/unit/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const JUEGOS = path.resolve(__dirname, '../..');
const F = require('../../fideo/logica.js'), P = require('../../pisotones/logica.js'), S = require('../../comun/sonido.js'), L = require('../../escondite/logica.js');
const { DIBUJOS } = require('../../escondite/muebles.js'), { OBJETOS } = require('../../comun/objetos.js');

// ───────────── Fideo ─────────────
test('Fideo: la dificultad sube con el tiempo y nunca se vuelve imposible', () => {
  let antes = F.ritmo(0);
  for (let t = 5; t < 400; t += 5) { const r = F.ritmo(t); assert.ok(r.espera <= antes.espera && r.caida >= antes.caida); assert.ok(r.espera >= 1 && r.aviso >= 0.45); antes = r; }
});
test('Fideo: el tiro pasa por donde estaba Fideo y la lluvia deja un hueco', () => {
  for (const [x, y] of [[100, 300], [600, 700], [360, 200]]) {
    const [g] = F.cubetada('uno', 360, 900, { x, y });
    const T = Math.max(0.55, Math.min(1.05, (900 - y) / 900 + 0.35));
    assert.ok(Math.abs(360 + g.vx * T - x) < 1e-6 && Math.abs(900 + g.vy * T + (F.GRAVEDAD * T * T) / 2 - y) < 1e-6);
  }
  assert.equal(F.cubetada('tres', 360, 900, { x: 360, y: 400 }).length, 3);
  for (const a of [0, 0.3, 0.99]) assert.equal(F.cubetada('lluvia', 360, 900, { x: 360, y: 400 }, () => a).length, 4);
});
test('Fideo: las hileras caben en la pantalla y los premios del ropero van en orden', () => {
  for (let i = 0; i < 300; i++) for (const c of F.hilera(40)) assert.ok(c.x >= 60 && c.x <= 660 && F.PUNTOS[c.tipo]);
  assert.deepEqual(F.ganados(0), ['nada']);
  assert.equal(F.siguiente(0).meta, 500);
  assert.equal(F.siguiente(1e6), null);
  assert.deepEqual([0, 8, 20, 36, 60].map(F.multiplicador), [1, 2, 3, 4, 5]);
});

// ───────────── Pisotones ─────────────
test('Pisotones: los pasos van con la música, no se amontonan y se turnan los pies', () => {
  for (const c of P.CANCIONES) {
    const pasos = P.armarPasos(c), { dura, corchea } = S.componer(c);
    assert.ok(pasos.length > 50, c.id);
    assert.ok(pasos[0].t > c.vuelo * 0.9 && pasos.at(-1).t < dura, c.id);
    for (let i = 1; i < pasos.length; i++) assert.ok(pasos[i].t - pasos[i - 1].t >= corchea - 1e-9 && pasos[i].t - pasos[i - 1].t > P.BIEN, `${c.id} paso ${i}`);
    const pies = pasos.filter((p) => p.lado !== 'vuelta').map((p) => p.lado);
    pies.forEach((l, i) => assert.equal(l, i % 2 ? 'der' : 'izq'));
    for (const parte of c.partes) assert.equal(parte.acordes.length, parte.pasos.length, c.id);
  }
});
test('Pisotones: juzga cerca, lejos, lado equivocado y vuelta', () => {
  const pasos = [{ t: 1, lado: 'izq' }, { t: 2, lado: 'vuelta' }];
  assert.equal(P.juzgar(pasos, 1.02, 'izq').tipo, 'perfecto');
  assert.equal(P.juzgar(pasos, 1.12, 'izq').tipo, 'bien');
  assert.equal(P.juzgar(pasos, 1.02, 'der'), null);
  assert.equal(P.juzgar(pasos, 1.4, 'izq'), null);
  assert.equal(P.juzgar(pasos, 2, 'der').paso.lado, 'vuelta');
  assert.deepEqual([0, 1, 3, 4, 9].map(P.estrellasPor), [3, 2, 2, 1, 1]);
});

// ───────────── Escondite ─────────────
test('Escondite: a todo se puede llegar caminando y nada queda dentro de un mueble', () => {
  for (const n of L.NIVELES) {
    const bases = n.muebles.map(L.baseDe), mapa = L.crearMapa(bases);
    for (const [x, y] of [...n.tareas.flatMap((t) => t.puntos || [t.en]), ...n.ronda, ...(n.globos || []), ...(n.final ? [] : [[n.salida, 44]])]) {
      assert.ok(!bases.some((b) => L.dentroDe(b, x, y, 8)), `${n.id}: ${x},${y} dentro de un mueble`);
      const fin = L.camino(mapa, ...n.inicio, x, y).at(-1);
      assert.ok(fin && Math.hypot(fin[0] - x, fin[1] - y) < 40, `${n.id}: no se llega a ${x},${y}`);
    }
    for (const b of bases) assert.ok(b.x >= 0 && b.x + b.w <= L.ANCHO && b.y >= 0 && b.y + b.h <= L.ALTO, `${n.id}: mueble fuera de la sala`);
    for (const [tipo] of n.muebles) assert.ok(DIBUJOS[tipo] && L.MUEBLES[tipo], tipo);
    for (const t of n.tareas) if (t.objeto) assert.ok(OBJETOS[t.objeto], t.objeto);
    if (!n.final) assert.ok(n.muebles.filter(([t]) => L.MUEBLES[t].esconde).length >= 3, `${n.id}: pocos escondites`);
  }
});
test('Escondite: Valeria no ve a través de los muebles, ni de espaldas, ni de lejos', () => {
  const v = { x: 100, y: 400, ang: 0, alcance: 300 }, mueble = { x: 200, y: 350, w: 40, h: 100 };
  assert.ok(L.ve(v, 300, 400, []));
  assert.ok(!L.ve(v, 300, 400, [mueble]));
  assert.ok(!L.ve(v, 20, 400, []));
  assert.ok(L.ve(v, 60, 400, []), 'de muy cerca sí te nota');
  assert.ok(!L.ve(v, 420, 400, []));
  assert.ok(!L.ve(v, 200, 600, []));
  assert.ok(Math.abs(L.rayo(100, 400, 0, 900, [mueble]) - 100) < 1e-6);
  for (const [x, y] of L.cono(v, [mueble])) assert.ok(x >= -1 && x <= L.ANCHO + 1 && y >= -1 && y <= L.ALTO + 1);
});
test('Escondite: al empezar, Valeria no te ve en ningún nivel', () => {
  for (const n of L.NIVELES) for (let a = 0; a < 6.28; a += 0.2) assert.ok(!L.ve({ x: n.ronda[0][0], y: n.ronda[0][1], ang: a, alcance: n.alcance }, ...n.inicio, n.muebles.map(L.baseDe)), n.id);
});
test('Escondite: los choques te sacan del mueble y las estrellas cuentan bien', () => {
  const b = { x: 300, y: 300, w: 100, h: 50 };
  for (let i = 0; i < 500; i++) { const p = L.acomodar(280 + Math.random() * 140, 280 + Math.random() * 90, 20, [b]); const cx = Math.max(300, Math.min(400, p.x)), cy = Math.max(300, Math.min(350, p.y)); assert.ok(Math.hypot(p.x - cx, p.y - cy) >= 19.99); }
  const n = L.NIVELES[0];
  assert.deepEqual(L.retos(n, { maximo: 10, tiempo: 5 }), [true, true, true]);
  assert.deepEqual(L.retos(n, { maximo: 80, tiempo: n.meta + 1 }), [true, false, false]);
});

// ───────────── páginas ─────────────
test('Las páginas solo enlazan y cargan archivos que existen', () => {
  for (const pag of ['index.html', 'fideo/index.html', 'pisotones/index.html', 'escondite/index.html']) {
    const html = fs.readFileSync(path.join(JUEGOS, pag), 'utf8'), dir = path.dirname(path.join(JUEGOS, pag));
    const rutas = [...html.matchAll(/(?:href|src|content)="([^"]+)"/g)].map((m) => m[1]).filter((r) => /\.(html|js|css|svg|png|jpg|webp)/.test(r) && !/^https?:/.test(r));
    assert.ok(rutas.length > 5, pag);
    for (const r of rutas) assert.ok(fs.existsSync(path.join(dir, r.split(/[?#]/)[0])), `${pag} → ${r}`);
    assert.match(html, /<html lang="es">/);
    assert.equal((html.match(/<h1/g) || []).length, 1, pag);
  }
});
test('Los capítulos que enlaza cada nivel son el día + 1', () => {
  for (const x of [...L.NIVELES, ...P.CANCIONES]) assert.equal(x.cap, x.dia + 1, x.id);
});
