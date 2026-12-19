// herramientas/armar-retratos.mjs — rehace juego/retratos.js con la cara de cada personaje copiado de la serie
// (pelo, cabeza, su cara de la serie y su accesorio), a partir de personajes/<id>/base.js y del campo `retrato` de
// su receta (herramientas/rigs/<id>.mjs). El retrato de Camila (hecho a mano) se conserva.
//   node herramientas/armar-retratos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const PROHIBIDO = /<defs|<linearGradient|<radialGradient|<clipPath|<mask|<pattern|<filter|url\(#|<use[\s>]|<text[\s>]|mix-blend-mode|<script/;

const actuales = require(path.join(RAIZ, 'retratos.js')).RETRATOS;
const retratos = { camila: actuales.camila };

for (const archivo of fs.readdirSync(path.join(RAIZ, 'herramientas', 'rigs')).sort()) {
  const receta = (await import(pathToFileURL(path.join(RAIZ, 'herramientas', 'rigs', archivo)).href)).default;
  const base = path.join(RAIZ, 'personajes', receta.id, 'base.js');
  if (!receta.retrato || !fs.existsSync(base)) continue;
  const B = require(base);
  const { viewBox, cara, capas } = receta.retrato;
  const partes = capas.map((c) => (c === 'cara'
    ? B.caras.ojos[cara.ojos] + (B.caras.cejas[cara.cejas] || '') + B.caras.bocas[cara.boca]
    : B.capas[c] || ''));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" data-retrato="${receta.id}" aria-hidden="true">${partes.join('')}</svg>`;
  if (PROHIBIDO.test(svg)) throw new Error(`${receta.id}: el retrato usa algo prohibido`);
  retratos[receta.id] = svg;
  console.log(`${receta.id}: ${(svg.length / 1024).toFixed(1)} KB`);
}

const js = `// retratos.js — caras livianas para las tarjetas de la pantalla de escoger personaje (sin <text> ni referencias).
// GENERADO por herramientas/armar-retratos.mjs (salvo el de Camila, hecho a mano). Mientras un personaje no tenga
// retrato, su tarjeta muestra la inicial.
(function (global) {
  'use strict';
  const RETRATOS = ${JSON.stringify(retratos, null, 1)};

  const retrato = (id) => RETRATOS[id] || null;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { retrato, RETRATOS };
  } else {
    (global.Juego = global.Juego || {}).retratos = { retrato, RETRATOS };
  }
})(globalThis);
`;
fs.writeFileSync(path.join(RAIZ, 'retratos.js'), js);
console.log(`retratos.js: ${(js.length / 1024).toFixed(1)} KB`);
