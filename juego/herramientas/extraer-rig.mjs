// herramientas/extraer-rig.mjs — saca a un personaje de una escena de la serie (Desktop/Series tiktok/Camila/...)
// y escribe juego/personajes/<id>/base.js con sus capas ya separadas. Solo desarrollo: no es parte del juego.
//
//   node herramientas/extraer-rig.mjs listar <escena.html> <selector> [profundidad]   → árbol del grupo, para escribir la receta
//   node herramientas/extraer-rig.mjs generar herramientas/rigs/<id>.mjs                → escribe personajes/<id>/base.js
//
// La receta (herramientas/rigs/<id>.mjs) dice qué selector va a qué capa. Cada trazo se copia con:
//   - su transformación compuesta respecto al grupo raíz (aunque se saque de un grupo girado o escalado),
//   - sus colores y grosores calculados (los que venían de clases CSS quedan como atributos),
//   - sin ids, clases ni estilos; sin <text> ni <use> (se avisa).
// Los grupos de caras (ojos, bocas, cejas) se sacan aunque estén ocultos (opacity 0) en la escena.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const RAIZ_JUEGO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));

function contenidoDeEscena(archivo) {
  const html = fs.readFileSync(archivo, 'utf8');
  const i = html.indexOf('<template>');
  const j = html.lastIndexOf('</template>');
  const dentro = i >= 0 && j > i ? html.slice(i + '<template>'.length, j) : html;
  return dentro.replace(/<script[\s\S]*?<\/script>/g, '');
}

async function conEscena(archivo, fn) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(`<body style="margin:0">${contenidoDeEscena(archivo)}</body>`, { waitUntil: 'domcontentloaded' });
    return await fn(page);
  } finally {
    await browser.close();
  }
}

// ─────────── listar ───────────
async function listar(escena, selector, profundidad = 4) {
  const arbol = await conEscena(escena, (page) =>
    page.evaluate((sel, prof) => {
      const raiz = document.querySelector(sel);
      if (!raiz) return `No encontré ${sel}`;
      const lineas = [];
      const caja = (el) => {
        try {
          const b = el.getBBox();
          return `${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}×${Math.round(b.height)}`;
        } catch {
          return '';
        }
      };
      const ver = (el, n) => {
        const cs = getComputedStyle(el);
        const hijos = [...el.children];
        const desc = `${'  '.repeat(n)}${el.tagName}${el.id ? '#' + el.id : ''}${el.getAttribute('opacity') !== null ? ' op=' + el.getAttribute('opacity') : ''} fill=${cs.fill} st=${cs.stroke} sw=${cs.strokeWidth} ${caja(el)}${hijos.length ? ` [${hijos.length}]` : ''}`;
        lineas.push(desc);
        if (n < prof) hijos.forEach((h) => ver(h, n + 1));
      };
      ver(raiz, 0);
      return lineas.join('\n');
    }, selector, Number(profundidad)),
  );
  console.log(arbol);
}

// ─────────── generar ───────────
async function generar(rutaReceta) {
  const receta = (await import(pathToFileURL(path.resolve(rutaReceta)).href)).default;
  const resultado = await conEscena(receta.escena, (page) => page.evaluate(extraerEnLaPagina, receta));
  if (resultado.error) throw new Error(resultado.error);
  for (const aviso of resultado.avisos) console.warn('aviso:', aviso);
  const salida = path.join(RAIZ_JUEGO, 'personajes', receta.id, 'base.js');
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  const datos = { id: receta.id, viewBox: resultado.viewBox, piel: receta.piel, capas: resultado.capas, caras: resultado.caras, retrato: resultado.retrato };
  const js = `// personajes/${receta.id}/base.js — GENERADO por herramientas/extraer-rig.mjs desde
// ${path.relative(path.resolve(RAIZ_JUEGO, '..', '..', '..'), receta.escena).replace(/\\/g, '/')} (${receta.raiz}). No se edita a mano: se cambia la receta
// herramientas/rigs/${receta.id}.mjs y se vuelve a generar.
(function (global) {
  'use strict';
  const BASE = ${JSON.stringify(datos, null, 1)};
  if (typeof module !== 'undefined' && module.exports) module.exports = BASE;
  else ((global.Juego = global.Juego || {}).bases = global.Juego.bases || {})[BASE.id] = BASE;
})(globalThis);
`;
  fs.writeFileSync(salida, js);
  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  console.log(`Escrito ${path.relative(RAIZ_JUEGO, salida)} (${kb(js.length)}); viewBox ${resultado.viewBox}`);
  for (const [capa, svg] of Object.entries(resultado.capas)) console.log(`  ${capa}: ${kb(svg.length)}`);
  console.log(`  caras: ${Object.entries(resultado.caras).map(([t, m]) => `${t} ${Object.keys(m).join('/')}`).join(' · ')}`);
  if (resultado.sinCapa.length) console.log(`  sin capa (fueron a "${receta.resto || 'cuerpo'}"): ${resultado.sinCapa.length} trazos`);
}

// Corre dentro de Chrome: no puede usar nada de afuera.
function extraerEnLaPagina(receta) {
  const raiz = document.querySelector(receta.raiz);
  if (!raiz) return { error: `No encontré ${receta.raiz}` };
  const avisos = [];
  const FORMAS = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
  const GEOMETRIA = ['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'x1', 'y1', 'x2', 'y2', 'points'];
  const r2 = (n) => Math.round(n * 100) / 100;

  for (const sel of receta.quitar || []) for (const el of raiz.querySelectorAll(sel)) el.remove();
  // partes ocultas en esa escena que sí son del look (p. ej. los tenis nuevos del señor de los fideos)
  for (const sel of receta.mostrar || []) for (const el of raiz.querySelectorAll(sel)) el.removeAttribute('opacity');
  for (const el of raiz.querySelectorAll('text, use')) {
    avisos.push(`se quitó <${el.tagName}>${el.id ? ' #' + el.id : ''} dentro de ${el.parentElement && el.parentElement.id}`);
    el.remove();
  }

  const raizInv = raiz.getCTM().inverse();
  const hex = (c) => {
    const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c);
    if (!m) return c === 'none' ? 'none' : c;
    if (m[4] !== undefined && Number(m[4]) === 0) return 'none';
    return '#' + [m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, '0')).join('');
  };
  const recolor = (receta.recolor || {});

  // Más simple y robusto: opacity del atributo de cada ancestro (las escenas usan el atributo).
  function opacidadAtributos(el, forzados) {
    let o = 1;
    for (let n = el; n && n !== raiz; n = n.parentElement) {
      if (forzados.has(n)) continue;
      if (getComputedStyle(n).display === 'none') return 0;
      if (n.hasAttribute('opacity')) o *= Number(n.getAttribute('opacity'));
    }
    return o;
  }

  function trazo(el, forzados, extra = {}) {
    const cs = getComputedStyle(el);
    const m = raizInv.multiply(el.getCTM());
    const attrs = [];
    for (const g of GEOMETRIA) if (el.hasAttribute(g)) attrs.push(`${g}="${el.getAttribute(g)}"`);
    let fill = extra.fill || hex(cs.fill);
    let stroke = extra.stroke || hex(cs.stroke);
    if (recolor[fill]) fill = recolor[fill];
    if (recolor[stroke]) stroke = recolor[stroke];
    attrs.push(`fill="${fill}"`);
    if (stroke !== 'none') {
      attrs.push(`stroke="${stroke}"`, `stroke-width="${r2(parseFloat(cs.strokeWidth))}"`);
      if (cs.strokeLinecap !== 'butt') attrs.push(`stroke-linecap="${cs.strokeLinecap}"`);
      if (cs.strokeLinejoin !== 'miter') attrs.push(`stroke-linejoin="${cs.strokeLinejoin}"`);
      if (cs.strokeDasharray && cs.strokeDasharray !== 'none') attrs.push(`stroke-dasharray="${cs.strokeDasharray.replace(/px/g, '')}"`);
      if (Number(cs.strokeOpacity) !== 1) attrs.push(`stroke-opacity="${cs.strokeOpacity}"`);
    }
    if (Number(cs.fillOpacity) !== 1) attrs.push(`fill-opacity="${cs.fillOpacity}"`);
    const o = opacidadAtributos(el, forzados) * (extra.opacidad ?? 1);
    if (o < 0.999) attrs.push(`opacity="${r2(o)}"`);
    const esIdentidad = Math.abs(m.a - 1) < 1e-6 && Math.abs(m.d - 1) < 1e-6 && Math.abs(m.b) < 1e-6 && Math.abs(m.c) < 1e-6 && Math.abs(m.e) < 1e-6 && Math.abs(m.f) < 1e-6;
    if (!esIdentidad) attrs.push(`transform="matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((n) => r2(n)).join(' ')})"`);
    return `<${el.tagName} ${attrs.join(' ')}/>`;
  }

  const formasDe = (el) => (FORMAS.has(el.tagName) ? [el] : [...el.querySelectorAll([...FORMAS].join(','))]);

  // 1) Caras: cada grupo, visible aunque en la escena esté oculto.
  const caras = {};
  const enCaras = new Set();
  for (const [tipo, mapa] of Object.entries(receta.caras || {})) {
    caras[tipo] = {};
    for (const [nombre, sel] of Object.entries(mapa)) {
      const lista = Array.isArray(sel) ? sel : [sel];
      const partes = [];
      for (const s of lista) {
        const el = raiz.querySelector(s);
        if (!el) { avisos.push(`cara ${tipo}.${nombre}: no encontré ${s}`); continue; }
        const forzados = new Set([el]);
        for (const f of formasDe(el)) {
          enCaras.add(f);
          if (opacidadAtributos(f, forzados) > 0) partes.push(trazo(f, forzados));
        }
      }
      caras[tipo][nombre] = partes.join('');
    }
  }
  // Grupos de caras que no se usan: se descartan (no deben caer en ninguna capa).
  for (const sel of receta.carasDescartadas || []) for (const el of raiz.querySelectorAll(sel)) for (const f of formasDe(el)) enCaras.add(f);

  // 2) Capas: cada trazo visible va a la primera capa cuyo selector lo contiene.
  const reglas = [];
  for (const [capa, sels] of Object.entries(receta.capas || {})) for (const s of sels) reglas.push([capa, s]);
  const capas = {};
  const sinCapa = [];
  const vacio = new Set();
  for (const f of formasDe(raiz)) {
    if (enCaras.has(f)) continue;
    if (opacidadAtributos(f, vacio) <= 0) continue;
    const regla = reglas.find(([, s]) => f.matches(s) || f.closest(s));
    const capa = regla ? regla[0] : receta.resto || 'cuerpo';
    if (!regla) sinCapa.push(f.tagName);
    (capas[capa] = capas[capa] || []).push(trazo(f, vacio));
  }
  // 3) Piel debajo de la ropa: copias de las formas de la ropa, pintadas del color de piel.
  const piel = [];
  for (const s of receta.pielDe || []) {
    for (const el of raiz.querySelectorAll(s)) {
      for (const f of formasDe(el)) {
        if (enCaras.has(f) || opacidadAtributos(f, vacio) <= 0) continue;
        const cs = getComputedStyle(f);
        if (f.tagName === 'line' || f.tagName === 'polyline') {
          // brazos hechos de líneas: el contorno se queda; la línea de color pasa a ser de piel
          const contorno = hex(cs.stroke) === (receta.tinta || '#1c1410');
          piel.push(trazo(f, vacio, contorno ? {} : { stroke: receta.piel }));
          continue;
        }
        if (hex(cs.fill) === 'none') continue; // solo rellenos: las rayitas de detalle no
        piel.push(trazo(f, vacio, { fill: receta.piel }));
      }
    }
  }
  const salidaCapas = Object.fromEntries(Object.entries(capas).map(([k, v]) => [k, v.join('')]));
  salidaCapas.piel = piel.join('');

  // 4) viewBox: la caja del personaje visible, con margen, a la proporción 560:1280.
  const b = raiz.getBBox();
  const margen = receta.margen ?? 30;
  let h = b.height + margen * 2;
  let w = (h * 560) / 1280;
  if (w < b.width + margen * 2) { w = b.width + margen * 2; h = (w * 1280) / 560; }
  const cx = receta.centroX ?? b.x + b.width / 2;
  const pies = b.y + b.height + margen;
  const viewBox = [cx - w / 2, pies - h, w, h].map((n) => Math.round(n)).join(' ');

  return { capas: salidaCapas, caras, viewBox, avisos, sinCapa, retrato: null };
}

const [modo, ...args] = process.argv.slice(2);
if (modo === 'listar') await listar(...args);
else if (modo === 'generar') await generar(args[0]);
else {
  console.error('Uso: node herramientas/extraer-rig.mjs listar <escena.html> <selector> [profundidad] | generar <receta.mjs>');
  process.exit(1);
}
