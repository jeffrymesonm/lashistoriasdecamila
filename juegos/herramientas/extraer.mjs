// extraer.mjs — saca de los videos de la serie los muñecos (comun/munecos/<id>.js) y los fondos (comun/img/<id>.webp).
// Solo desarrollo: los juegos usan los archivos ya hechos.   node herramientas/extraer.mjs [id …]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { abrirChrome, JUEGOS } from './chrome.mjs';
import { SERIE, MUNECOS, FONDOS } from './recetas.mjs';

const importar = (rel) => import(pathToFileURL(path.join(SERIE, rel)).href);
const BODA = await (async () => {
  const { personajes } = await importar('camila-ep30-boda/build/personajes30.mjs');
  const { sebastianSVG } = await importar('camila-ep30-boda/build/sebastian.mjs');
  return personajes(SERIE, sebastianSVG);
})();
const lugares = await importar('camila-ep30-boda/build/lugares30.mjs');
const invitados = JSON.parse(fs.readFileSync(path.join(SERIE, 'camila-ep30-boda/build/invitados.json'), 'utf8'));

const contenido = (escena) => {
  const html = fs.readFileSync(path.join(SERIE, escena, 'compositions/scene.html'), 'utf8');
  return html.slice(html.indexOf('<template>') + 10, html.lastIndexOf('</template>')).replace(/<script[\s\S]*?<\/script>/g, '');
};
const LETRA = '<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&display=block" rel="stylesheet">';

const pedidos = process.argv.slice(2);
const toca = (id) => !pedidos.length || pedidos.includes(id);
const browser = await abrirChrome();
const page = await browser.newPage();
fs.mkdirSync(path.join(JUEGOS, 'comun/munecos'), { recursive: true });
fs.mkdirSync(path.join(JUEGOS, 'comun/img'), { recursive: true });

for (const receta of MUNECOS.filter((m) => toca(m.id))) {
  const dentro = receta.boda ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${BODA[receta.boda]}</svg>` : contenido(receta.escena);
  await page.setContent(`<body style="margin:0">${dentro}</body>`, { waitUntil: 'domcontentloaded' });
  const r = await page.evaluate(sacarMuneco, receta);
  if (r.error) throw new Error(`${receta.id}: ${r.error}`);
  r.avisos.forEach((a) => console.warn(`  aviso ${receta.id}: ${a}`));
  const datos = { id: receta.id, escala: receta.escala || 1, ancla: [(receta.ancla || [540])[0], (receta.ancla || [])[1] ?? r.caja[1] + r.caja[3] - 4], caja: r.caja, partes: r.partes, caras: r.caras, extras: r.extras };
  const js = `// GENERADO por herramientas/extraer.mjs desde los dibujos de la serie. No se edita a mano (ver herramientas/recetas.mjs).\n(globalThis.Munecos = globalThis.Munecos || {})[${JSON.stringify(receta.id)}] = ${JSON.stringify(datos)};\n`;
  fs.writeFileSync(path.join(JUEGOS, 'comun/munecos', `${receta.id}.js`), js);
  console.log(`${receta.id}: ${(js.length / 1024).toFixed(1)} KB · caja ${r.caja.join(' ')} · ${r.partes.map((p) => p.n).join(' ')}`);
}

for (const f of FONDOS.filter((x) => toca(x.id))) {
  await page.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1.25 });
  let dentro;
  if (f.lugar) {
    const extra = f.lugar === 'salon' ? lugares.salonGente() : '';
    dentro = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.caja.join(' ')}"><defs><linearGradient id="b-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74c0fc"/><stop offset="1" stop-color="#d0ebff"/></linearGradient>${lugares.invitados(invitados)}</defs><g id="raiz">${lugares[f.lugar]()}${extra}</g></svg>`;
  } else dentro = contenido(f.escena);
  await page.setContent(`${LETRA}<body style="margin:0">${dentro}</body>`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(async (f) => {
    const g = document.querySelector(f.raiz || '#raiz');
    const svg = g.ownerSVGElement;
    g.setAttribute('opacity', '1');
    if (f.lugar) { for (const h of g.children) h.setAttribute('opacity', '1'); for (const m of g.querySelectorAll('[id^="b-mano"]')) m.remove(); }
    for (const q of f.quitar || []) g.querySelectorAll(q).forEach((e) => e.remove());
    for (let n = g; n !== svg; n = n.parentElement) for (const s of [...n.parentElement.children]) if (s !== n && !/^(defs|style)$/i.test(s.tagName)) s.remove();
    document.body.replaceChildren(...document.querySelectorAll('style'), svg);
    svg.style.cssText = 'position:absolute;left:0;top:0;width:720px;height:1280px;display:block;transform:none;opacity:1';
    svg.setAttribute('viewBox', (f.caja || [0, 0, 1080, 1920]).join(' '));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    await Promise.race([document.fonts.load('40px "Archivo Black"').then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 5000))]);
  }, f);
  const salida = path.join(JUEGOS, 'comun/img', `${f.id}.webp`);
  await page.screenshot({ path: salida, type: 'webp', quality: 82 });
  console.log(`${f.id}.webp: ${(fs.statSync(salida).size / 1024).toFixed(0)} KB`);
}
await browser.close();

// Corre dentro de Chrome: aplana cada parte del personaje (colores calculados, transformaciones compuestas, sin ids).
function sacarMuneco(receta) {
  const raiz = document.querySelector(receta.raiz);
  if (!raiz) return { error: `no encontré ${receta.raiz}` };
  const avisos = [];
  const FORMAS = 'path,circle,ellipse,rect,line,polyline,polygon';
  const GEO = ['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'x1', 'y1', 'x2', 'y2', 'points'];
  const n2 = (n) => Math.round(n * 100) / 100;
  for (let e = raiz; e; e = e.parentElement) if (e.hasAttribute && e.hasAttribute('opacity')) e.removeAttribute('opacity');
  for (const [sel, atr, val] of receta.pintar || []) raiz.querySelectorAll(sel).forEach((e) => e.setAttribute(atr, val));
  for (const s of receta.ver) { const e = raiz.querySelector(s); if (e) { e.setAttribute('opacity', '1'); } else avisos.push(`no está ${s}`); }
  for (const s of receta.ocultar) raiz.querySelectorAll(s).forEach((e) => e.setAttribute('opacity', '0'));
  raiz.querySelectorAll('use').forEach((u) => { // una copia de otra parte (la segunda bota de Mateo)
    const o = document.querySelector(u.getAttribute('href'));
    if (o && raiz.contains(o)) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); if (u.hasAttribute('transform')) g.setAttribute('transform', u.getAttribute('transform')); const c = o.cloneNode(true); c.removeAttribute('id'); g.append(c); u.replaceWith(g); } else u.remove();
  });
  raiz.querySelectorAll('text').forEach((e) => e.remove());
  const inv = raiz.getCTM().inverse();
  const hex = (c) => {
    const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c);
    if (!m) return 'none';
    if (m[4] !== undefined && +m[4] === 0) return 'none';
    return '#' + [m[1], m[2], m[3]].map((v) => (+v).toString(16).padStart(2, '0')).join('');
  };
  const opacidad = (el, forzados) => {
    let o = 1;
    for (let n = el; n && n !== raiz; n = n.parentElement) {
      if (forzados && forzados.has(n)) continue;
      if (getComputedStyle(n).display === 'none') return 0;
      if (n.hasAttribute('opacity')) o *= +n.getAttribute('opacity');
    }
    return o;
  };
  const trazo = (el, o) => {
    const cs = getComputedStyle(el), m = inv.multiply(el.getCTM()), a = [];
    for (const g of GEO) if (el.hasAttribute(g)) a.push(`${g}="${el.getAttribute(g).replace(/\s+/g, ' ').trim()}"`);
    if (/url\(/.test(cs.fill)) avisos.push('relleno con url()');
    a.push(`fill="${hex(cs.fill)}"`);
    const st = hex(cs.stroke);
    if (st !== 'none') {
      a.push(`stroke="${st}"`, `stroke-width="${n2(parseFloat(cs.strokeWidth))}"`);
      if (cs.strokeLinecap !== 'butt') a.push(`stroke-linecap="${cs.strokeLinecap}"`);
      if (cs.strokeLinejoin !== 'miter') a.push(`stroke-linejoin="${cs.strokeLinejoin}"`);
      if (cs.strokeDasharray && cs.strokeDasharray !== 'none') a.push(`stroke-dasharray="${cs.strokeDasharray.replace(/px/g, '')}"`);
    }
    if (+cs.fillOpacity !== 1) a.push(`fill-opacity="${cs.fillOpacity}"`);
    if (o < 0.999) a.push(`opacity="${n2(o)}"`);
    const id = Math.abs(m.a - 1) + Math.abs(m.d - 1) + Math.abs(m.b) + Math.abs(m.c) + Math.abs(m.e) + Math.abs(m.f) < 1e-4;
    if (!id) a.push(`transform="matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((v) => Math.round(v * 1e4) / 1e4).join(' ')})"`);
    return `<${el.tagName} ${a.join(' ')}/>`;
  };
  const caja = (els) => { // en unidades de la raíz, con el grueso del trazo
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const el of els) {
      const b = el.getBBox(), m = inv.multiply(el.getCTM()), g = (parseFloat(getComputedStyle(el).strokeWidth) || 0) / 2 + 2;
      for (const [x, y] of [[b.x - g, b.y - g], [b.x + b.width + g, b.y - g], [b.x - g, b.y + b.height + g], [b.x + b.width + g, b.y + b.height + g]]) {
        const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
    }
    return els.length ? [x0, y0, x1 - x0, y1 - y0].map(Math.round) : [0, 0, 0, 0];
  };
  const formasDe = (el) => (el.matches(FORMAS) ? [el] : [...el.querySelectorAll(FORMAS)]);
  const reservados = new Set();
  const grupo = (mapa) => Object.fromEntries(Object.entries(mapa || {}).map(([nombre, sels]) => {
    const els = [], svg = [];
    for (const s of sels) {
      const el = raiz.querySelector(s);
      if (!el) { avisos.push(`${nombre}: no está ${s}`); continue; }
      const forz = new Set([el]);
      for (const f of formasDe(el)) { reservados.add(f); const o = opacidad(f, forz); if (o > 0) { els.push(f); svg.push([f, trazo(f, o)]); } }
    }
    svg.sort((a, b) => (a[0].compareDocumentPosition(b[0]) & 4 ? -1 : 1));
    return [nombre, { svg: svg.map((x) => x[1]).join(''), caja: caja(els) }];
  }));
  const caras = grupo(receta.caras);
  const extras = grupo(receta.extras);
  const reglas = Object.entries(receta.partes).flatMap(([n, p]) => p.sel.map((s) => [n, s]));
  const porParte = new Map();
  const primeraCara = [...reservados].sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1))[0];
  for (const f of raiz.querySelectorAll(FORMAS)) {
    if (reservados.has(f)) continue;
    const o = opacidad(f);
    if (o <= 0) continue;
    const regla = reglas.find(([, s]) => f.matches(s) || f.closest(s));
    const nombre = regla ? regla[0] : 'cuerpo';
    // lo de la cabeza que va por delante de la cara no se separa: la cara se dibuja encima de la cabeza y debajo de los lentes
    if (!porParte.has(nombre)) porParte.set(nombre, []);
    porParte.get(nombre).push([f, trazo(f, o)]);
  }
  const partes = [...porParte].map(([n, fs]) => {
    const def = receta.partes[n] || {};
    let piv = null;
    if (def.piv) { const e = raiz.matches(def.piv[0]) ? raiz : raiz.querySelector(def.piv[0]); const m = inv.multiply(e.getCTM()); piv = [m.a * def.piv[1] + m.c * def.piv[2] + m.e, m.b * def.piv[1] + m.d * def.piv[2] + m.f].map(Math.round); }
    return { n, padre: def.padre, piv, caja: caja(fs.map((x) => x[0])), svg: fs.map((x) => x[1]).join('') };
  });
  const todos = [...porParte.values()].flat().map((x) => x[0]);
  return { partes, caras, extras, caja: caja(todos), avisos: [...new Set(avisos)] };
}
