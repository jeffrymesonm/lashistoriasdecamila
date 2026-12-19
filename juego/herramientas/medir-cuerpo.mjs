// herramientas/medir-cuerpo.mjs — mide el cuerpo de cada personaje copiado de la serie (cajas de cabeza, ojos, boca,
// cuello, torso, piernas, pies, brazos y manos) para escribir su geometría en personajes/<id>/piezas.js.
//   node herramientas/medir-cuerpo.mjs [id...]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(RAIZ, 'personajes'));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
for (const id of ids) {
  const B = require(path.join(RAIZ, 'personajes', id, 'base.js'));
  const grupos = { ...B.capas, ojos: Object.values(B.caras.ojos)[0], boca: Object.values(B.caras.bocas)[0] };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${B.viewBox}">${Object.entries(grupos).map(([k, v]) => `<g id="g-${k}">${v}</g>`).join('')}</svg>`;
  await page.setContent(`<body>${svg}</body>`);
  const m = await page.evaluate(() => {
    const r = (n) => Math.round(n);
    const caja = (el) => { const b = el.getBBox(); return [r(b.x), r(b.y), r(b.width), r(b.height)]; };
    const res = {};
    for (const g of document.querySelectorAll('g[id^="g-"]')) res[g.id.slice(2)] = caja(g);
    // brazos: las líneas más gruesas de "manos" (contorno), con sus extremos en el espacio del personaje
    const lineas = [...document.querySelectorAll('#g-manos line')].map((l) => {
      const ctm = l.getCTM();
      const p = (x, y) => { const q = new DOMPoint(x, y).matrixTransform(ctm); return [r(q.x), r(q.y)]; };
      return { de: p(+l.getAttribute('x1'), +l.getAttribute('y1')), a: p(+l.getAttribute('x2'), +l.getAttribute('y2')), ancho: r(parseFloat(l.getAttribute('stroke-width')) * Math.hypot(ctm.a, ctm.b)) };
    });
    res.lineasManos = lineas;
    const circulos = [...document.querySelectorAll('#g-manos circle')].map((c) => caja(c));
    res.manosCirculos = circulos;
    return res;
  });
  console.log(`\n${id} viewBox ${B.viewBox}`);
  for (const [k, v] of Object.entries(m)) console.log(`  ${k}: ${JSON.stringify(v)}`);
}
await browser.close();
