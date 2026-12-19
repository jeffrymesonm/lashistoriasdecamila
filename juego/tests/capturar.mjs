// capturar.mjs — capturas para revisar el arte a ojo, a tamaño completo.
// Uso: node tests/capturar.mjs <nombre>      (nombres: antes)
// Salida: juego/capturas/<nombre>.png (la carpeta es solo de desarrollo y no cuenta en el peso del juego).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(RAIZ, 'capturas');
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => fs.existsSync(p));
if (!CHROME) throw new Error('No encontré Chrome ni Edge.');

// Referencia de Camila "antes": mismo lienzo de 560×1280 que usa el SVG.
const REF_ANTES = path.resolve(RAIZ, '..', 'capitulos/camila-cap01/refs/camila_antes_cuerpo.png');
const dataUrl = (archivo) => 'data:image/png;base64,' + fs.readFileSync(archivo).toString('base64');

const ESTILO = `
  html, body { margin: 0; background: #2b2b2b; }
  .fila { display: flex; gap: 24px; padding: 24px; width: max-content; }
  .escena { position: relative; width: 560px; height: 1280px; overflow: hidden; background: #B29BD0; }
  .escena .suelo { position: absolute; left: 0; right: 0; top: 880px; bottom: 0; background: #8F6140; }
  .escena .alfombra { position: absolute; left: -90px; width: 740px; top: 1150px; height: 200px; border-radius: 50%; background: #E7A6C8; }
  .escena svg.camila { position: absolute; left: 0; top: 0; width: 560px; height: 1280px; }
  .rotulo { color: #fff; font: 700 22px system-ui; margin: 0 0 8px; }
`;

const escena = (svg) => `<div class="escena"><div class="suelo"></div><div class="alfombra"></div>${svg.replace('<svg ', '<svg class="camila" ')}</div>`;

async function conPagina(fn) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1330, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(RAIZ, 'index.html')).href, { waitUntil: 'domcontentloaded' });
    await fn(page);
  } finally {
    await browser.close();
  }
}

const capturas = {
  async antes() {
    await conPagina(async (page) => {
      const svg = await page.evaluate(() => Juego.renderizarPersonaje(Juego.catalogo, Juego.estado.estadoInicial(Juego.catalogo)));
      const html = `<style>${ESTILO}</style><div class="fila">
        <div><p class="rotulo">Referencia (cap. 1)</p><img src="${dataUrl(REF_ANTES)}" width="560" height="1280"></div>
        <div><p class="rotulo">Juego (SVG)</p>${escena(svg)}</div></div>`;
      await page.setContent(html);
      await page.screenshot({ path: path.join(SALIDA, 'antes-vs-referencia.png'), fullPage: true });
      await page.setContent(`<style>${ESTILO}</style>${escena(svg)}`);
      const caja = await (await page.$('.escena')).boundingBox();
      await page.screenshot({ path: path.join(SALIDA, 'antes.png'), clip: caja });
    });
  },
};

// Acerca una región (x, y, ancho, alto del lienzo de 560×1280) de la referencia y del juego, a 2×.
async function comparaRegion(archivo, region) {
  const [x, y, w, h] = region;
  await conPagina(async (page) => {
    const svg = await page.evaluate(() => Juego.renderizarPersonaje(Juego.catalogo, Juego.estado.estadoInicial(Juego.catalogo)));
    const ventana = `width:${w}px;height:${h}px;overflow:hidden;position:relative;`;
    const html = `<style>${ESTILO} .escena { margin: -${y}px 0 0 -${x}px; }</style><div class="fila">
      <div style="${ventana}"><img src="${dataUrl(REF_ANTES)}" width="560" height="1280" style="position:absolute;left:-${x}px;top:-${y}px"></div>
      <div style="${ventana}">${escena(svg)}</div></div>`;
    await page.setViewport({ width: w * 2 + 72, height: h + 48, deviceScaleFactor: 2 });
    await page.setContent(html);
    await page.screenshot({ path: path.join(SALIDA, archivo), fullPage: true });
  });
}

capturas.cara = () => comparaRegion('cara-vs-referencia.png', [90, 190, 380, 400]);
capturas.manos = () => comparaRegion('manos-vs-referencia.png', [0, 780, 560, 260]);
capturas.pies = () => comparaRegion('pies-vs-referencia.png', [0, 940, 560, 340]);

// Hoja de contacto: una celda por pieza, con Camila recortada a `region` (viewBox del lienzo de 560×1280).
async function hoja(archivo, region, obtener, columnas = 3) {
  await conPagina(async (page) => {
    const items = await obtener(page); // [{ rotulo, svg }]
    const [, , w, h] = region.split(' ').map(Number);
    const ancho = 400;
    const alto = Math.round((ancho * h) / w);
    const celdas = items
      .map(({ rotulo, svg }) => `<div><p class="rotulo">${rotulo}</p><div class="celda" style="width:${ancho}px;height:${alto}px">${svg.replace('viewBox="0 0 560 1280"', `viewBox="${region}"`)}</div></div>`)
      .join('');
    await page.setViewport({ width: columnas * (ancho + 24) + 24, height: 800, deviceScaleFactor: 1 });
    await page.setContent(`<style>${ESTILO} .celda{background:#B29BD0;overflow:hidden} .celda svg{width:100%;height:100%;display:block} .rejilla{display:grid;grid-template-columns:repeat(${columnas},${ancho}px);gap:24px;padding:24px}</style><div class="rejilla">${celdas}</div>`);
    await page.screenshot({ path: path.join(SALIDA, archivo), fullPage: true });
  });
}

// Camila con cada pieza de una ranura (las especiales se desbloquean), con el color de la posición `color`.
const piezasDeRanura = (ranura, color = 0, base = null) => (page) =>
  page.evaluate((r, c, b) => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    return Juego.piezasDe(cat, r).map((p) => {
      let e = E.estadoInicial(cat);
      if (b) e = E.elegirPieza(cat, e, b);
      if (p.especial) e = E.desbloquear(cat, e, p.id);
      e = E.elegirPieza(cat, e, p.id, p.colores ? p.colores[Math.min(c, p.colores.length - 1)] : undefined);
      return { rotulo: p.nombre + (p.especial ? ' (especial)' : ''), svg: Juego.renderizarPersonaje(cat, e) };
    });
  }, ranura, color, base);

capturas.pelo = () => hoja('pelo.png', '0 0 560 900', piezasDeRanura('pelo'));
// Una celda por color de una pieza.
const coloresDe = (piezaId) => (page) =>
  page.evaluate((id) => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    const p = cat.piezas.find((x) => x.id === id);
    return p.colores.map((c) => ({ rotulo: c, svg: Juego.renderizarPersonaje(cat, E.elegirPieza(cat, E.estadoInicial(cat), id, c)) }));
  }, piezaId);

capturas['unas-lentes'] = async () => {
  await hoja('lentes.png', '100 300 360 200', piezasDeRanura('lentes'), 3);
  await hoja('ojos.png', '130 340 300 140', coloresDe('ojos'), 3);
  await hoja('unas.png', '0 820 560 200', piezasDeRanura('unas', 1), 2);
};

// Cada extra nuevo puesto sobre el look "antes", y el pajarito con cada peinado.
capturas.extras = async () => {
  await hoja('extras.png', '60 20 440 720', (page) => page.evaluate(() => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    return ['aretes', 'collar', 'lazo', 'gorro'].map((id) => ({
      rotulo: id,
      svg: Juego.renderizarPersonaje(cat, E.alternarExtra(cat, E.estadoInicial(cat), id)),
    }));
  }), 4);
  await hoja('pajarito.png', '0 0 560 720', (page) => page.evaluate(() => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    return Juego.piezasDe(cat, 'pelo').map((h) => {
      let e = E.estadoInicial(cat);
      if (h.especial) e = E.desbloquear(cat, e, h.id);
      return { rotulo: h.nombre, svg: Juego.renderizarPersonaje(cat, E.elegirPieza(cat, e, h.id)) };
    });
  }), 3);
};

// La pantalla final con un look armado, y la imagen que se comparte.
capturas.final = async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(RAIZ, 'index.html')).href, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.click('#boton-jugar');
    await page.waitForSelector('#pantalla-seleccion:not([hidden])');
    await page.click('#tarjetas [data-personaje="camila"]');
    await page.waitForSelector('#pantalla-juego:not([hidden])');
    await page.click('[data-pieza="trenza"]');
    await page.click('[data-pestana="ropa"]');
    await page.click('[data-pieza="fiesta"]');
    await page.click('[data-pestana="extras"]');
    await page.click('[data-pieza="collar"]');
    await page.click('#boton-listo');
    await page.screenshot({ path: path.join(SALIDA, 'pantalla-final-390x844.png') });
    const base64 = await page.evaluate(async () => {
      const blob = await Juego.compartir.crearImagenLook(document.querySelector('#camila-final').innerHTML, { texto: 'ejemplo.com/juego', glow: Juego.estado.glow(Juego.catalogo, Juego.estado.cargar(Juego.catalogo, localStorage)), nombre: 'Camila' });
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let texto = '';
      for (let i = 0; i < bytes.length; i += 8192) texto += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return btoa(texto);
    });
    fs.writeFileSync(path.join(SALIDA, 'imagen-compartir.png'), Buffer.from(base64, 'base64'));
  } finally {
    await browser.close();
  }
};

// Piezas con candado y la ventana de desbloqueo.
capturas.bloqueo = async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(RAIZ, 'index.html')).href, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.click('#boton-jugar');
    await page.waitForSelector('#pantalla-seleccion:not([hidden])');
    await page.click('#tarjetas [data-personaje="camila"]');
    await page.waitForSelector('#pantalla-juego:not([hidden])');
    await page.click('[data-pestana="ropa"]');
    await page.screenshot({ path: path.join(SALIDA, 'pantalla-bloqueo-390x844.png') });
    await page.click('[data-pieza="novia"]');
    await page.screenshot({ path: path.join(SALIDA, 'pantalla-dialogo-390x844.png') });
  } finally {
    await browser.close();
  }
};

capturas.ropa = async () => {
  await hoja('ropa.png', '0 480 560 800', piezasDeRanura('ropa'), 4);
  await hoja('zapatos.png', '0 900 560 380', piezasDeRanura('zapatos', 0, 'fiesta'), 2);
};

// La página real en varios tamaños de pantalla: inicio y juego (tras elegir un peinado), con las fuentes de verdad.
capturas.pantalla = async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  try {
    for (const [ancho, alto] of [[390, 844], [320, 568], [1280, 800]]) {
      const page = await browser.newPage();
      await page.setViewport({ width: ancho, height: alto, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(path.join(RAIZ, 'index.html')).href, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(SALIDA, `pantalla-inicio-${ancho}x${alto}.png`) });
      await page.click('#boton-jugar');
      await page.waitForSelector('#pantalla-seleccion:not([hidden])');
      await page.screenshot({ path: path.join(SALIDA, `pantalla-seleccion-${ancho}x${alto}.png`) });
      await page.click('#tarjetas [data-personaje="camila"]');
      await page.waitForSelector('#pantalla-juego:not([hidden])');
      await page.click('[data-pieza="trenza"]');
      await page.screenshot({ path: path.join(SALIDA, `pantalla-juego-${ancho}x${alto}.png`) });
      await page.close();
    }
  } finally {
    await browser.close();
  }
};

// Las caras de Camila (y Automática a los dos lados de la barra), junto a sus fotos de perfil de la serie.
const SERIE = path.resolve(RAIZ, '..', '..', '..', 'Series tiktok', 'Camila');
capturas.caras = async () => {
  await conPagina(async (page) => {
    const items = await page.evaluate(() => {
      const cat = Juego.catalogo;
      const E = Juego.estado;
      const celdas = [];
      for (const p of Juego.piezasDe(cat, 'cara')) {
        const e = E.elegirPieza(cat, E.estadoInicial(cat), p.id);
        const glows = p.id === 'auto' ? [0, 60, -60] : [0];
        for (const glow of glows) celdas.push({ rotulo: p.nombre + (p.id === 'auto' ? ` (barra ${glow})` : ''), svg: Juego.renderizarPersonaje(cat, e, { glow }) });
      }
      return celdas;
    });
    const region = '100 200 360 380';
    const celdas = items.map(({ rotulo, svg }) => `<div><p class="rotulo">${rotulo}</p><div class="celda">${svg.replace('viewBox="0 0 560 1280"', `viewBox="${region}"`)}</div></div>`).join('');
    const refs = ['Camila_Perfil_Cansada.png', 'Camila_Perfil_Decidida.png'].map((f) => `<div><p class="rotulo">Serie: ${f}</p><img src="${dataUrl(path.join(SERIE, f))}" width="380" height="380"></div>`).join('');
    await page.setViewport({ width: 4 * 404 + 24, height: 800, deviceScaleFactor: 1 });
    await page.setContent(`<style>${ESTILO} .celda{width:380px;height:400px;background:#B29BD0;overflow:hidden} .celda svg{width:100%;height:100%;display:block} .rejilla{display:grid;grid-template-columns:repeat(4,380px);gap:24px;padding:24px}</style><div class="rejilla">${celdas}${refs}</div>`);
    await page.screenshot({ path: path.join(SALIDA, 'caras.png'), fullPage: true });
  });
};

// Cada pieza de glow-down de Camila puesta sobre su look "antes" (la botarga desbloqueada).
capturas.desastre = () => hoja('desastre.png', '0 0 560 1280', (page) => page.evaluate(() => {
  const cat = Juego.catalogo;
  const E = Juego.estado;
  return cat.piezas.filter((p) => p.rumbo === 'baja').map((p) => {
    let e = E.estadoInicial(cat);
    if (p.especial) e = E.desbloquear(cat, e, p.id);
    e = Array.isArray(cat.ranuras.find((r) => r.id === p.ranura).original) ? E.alternarExtra(cat, e, p.id) : E.elegirPieza(cat, e, p.id);
    return { rotulo: p.nombre, svg: Juego.renderizarPersonaje(cat, e, { glow: E.glow(cat, e) }) };
  });
}), 4);

// Parecido de un personaje copiado de la serie: su dibujo tal cual en la escena de la serie, el del juego (look de la
// serie), la imagen de referencia si la hay, y sus caras. Uso: npm run capturar -- parecido <id>   (o parecido-todos)
const REFERENCIAS = {
  valeria: 'camila-ep19-comic/refs/valeria_rig.png',
  mateo: 'camila-ep22-yt/refs/mateo_rig.png',
  daniela: 'camila-extra24-daniela/snaps/final/Sebastian_y_Daniela_referencia.png',
  sebastian: 'camila-extra24-daniela/snaps/final/Sebastian_y_Daniela_referencia.png',
};

async function dibujoDeLaEscena(page, receta, viewBox) {
  const html = fs.readFileSync(receta.escena, 'utf8');
  const i = html.indexOf('<template>');
  const j = html.lastIndexOf('</template>');
  const dentro = html.slice(i + 10, j).replace(/<script[\s\S]*?<\/script>/g, '');
  await page.setContent(`<body style="margin:0">${dentro}</body>`, { waitUntil: 'domcontentloaded' });
  return page.evaluate((sel, vb, quitar, mostrar) => {
    const raiz = document.querySelector(sel);
    for (let n = raiz; n && n.tagName !== 'svg'; n = n.parentElement) n.removeAttribute('opacity');
    // lo mismo que se quitó al copiarlo, y sin la posición que tiene en esa escena
    for (const q of quitar) for (const el of raiz.querySelectorAll(q)) el.remove();
    for (const m of mostrar) for (const el of raiz.querySelectorAll(m)) el.removeAttribute('opacity');
    raiz.removeAttribute('transform');
    const estilos = [...document.querySelectorAll('style')].map((e) => e.outerHTML).join('');
    return `${estilos}<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" style="width:100%;height:100%">${raiz.outerHTML}</svg>`;
  }, receta.raiz, viewBox, receta.quitar || [], receta.mostrar || []);
}

capturas.parecido = async (id = process.argv[3]) => {
  if (!id) throw new Error('Falta el id: npm run capturar -- parecido <id>');
  const receta = (await import(pathToFileURL(path.join(RAIZ, 'herramientas', 'rigs', `${id}.mjs`)).href)).default;
  await conPagina(async (page) => {
    const datos = await page.evaluate(async (pid) => {
      const cat = await Juego.personajes.cargarPersonaje(pid);
      const E = Juego.estado;
      const base = E.estadoInicial(cat);
      const caras = Juego.piezasDe(cat, 'cara').filter((p) => p.id !== 'auto').map((p) => ({ rotulo: p.nombre, svg: Juego.renderizarPersonaje(cat, E.elegirPieza(cat, base, p.id)) }));
      const recorteCara = cat.ranuras.find((r) => r.id === 'cara').recorte;
      return { viewBox: cat.viewBox, juego: Juego.renderizarPersonaje(cat, base), caras, recorteCara };
    }, id);
    const serie = await dibujoDeLaEscena(page, receta, datos.viewBox);
    const ref = REFERENCIAS[id] ? `<div><p class="rotulo">Referencia (PNG)</p><img src="${dataUrl(path.resolve(RAIZ, '..', '..', '..', 'Series tiktok', 'Camila', REFERENCIAS[id]))}" style="height:900px"></div>` : '';
    const celda = (rotulo, svg, alto = 900) => `<div><p class="rotulo">${rotulo}</p><div style="height:${alto}px;width:${Math.round((alto * 560) / 1280)}px;background:#B29BD0">${svg.replace('<svg ', '<svg style="width:100%;height:100%" ')}</div></div>`;
    const caras = datos.caras.map((c) => `<div><p class="rotulo">${c.rotulo}</p><div style="width:260px;height:260px;background:#B29BD0">${c.svg.replace(`viewBox="${datos.viewBox}"`, `viewBox="${datos.recorteCara}"`).replace('<svg ', '<svg style="width:100%;height:100%" ')}</div></div>`).join('');
    await page.setViewport({ width: 1900, height: 1000, deviceScaleFactor: 1 });
    await page.setContent(`<style>${ESTILO} body{background:#2b2b2b}</style><div class="fila">${celda('En la serie (escena)', serie)}${celda('En el juego', datos.juego)}${ref}</div><div class="fila" style="flex-wrap:wrap;width:1800px">${caras}</div>`);
    await page.screenshot({ path: path.join(SALIDA, `parecido-${id}.png`), fullPage: true });
  });
};

// Los 6 personajes de la serie en una sola hoja (parada 2): cada hoja de parecido, una debajo de otra.
capturas['parecido-todos'] = async () => {
  const ids = ['valeria', 'mateo', 'daniela', 'sebastian', 'jefa', 'senor-fideos'];
  for (const id of ids) await capturas.parecido(id);
  await conPagina(async (page) => {
    const imgs = ids.map((id) => `<img src="${dataUrl(path.join(SALIDA, `parecido-${id}.png`))}" style="width:950px;display:block;margin:0 0 12px">`).join('');
    await page.setViewport({ width: 1920, height: 1000, deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0;background:#2b2b2b"><div style="display:grid;grid-template-columns:950px 950px;gap:12px;padding:6px">${imgs}</div></body>`);
    await page.screenshot({ path: path.join(SALIDA, 'parecido-todos.png'), fullPage: true });
  });
};

// Todas las piezas de un personaje de la serie, cada una puesta sobre su look de la serie.
// Uso: npm run capturar -- piezas <id>
capturas.piezas = async (id = process.argv[3]) => {
  if (!id) throw new Error('Falta el id: npm run capturar -- piezas <id>');
  await conPagina(async (page) => {
    const items = await page.evaluate(async (pid) => {
      const cat = await Juego.personajes.cargarPersonaje(pid);
      const E = Juego.estado;
      const base = cat.piezas.filter((p) => p.especial).reduce((e, p) => E.desbloquear(cat, e, p.id), E.estadoInicial(cat));
      return cat.piezas.filter((p) => p.rumbo).map((p) => {
        const multiple = Array.isArray(cat.ranuras.find((r) => r.id === p.ranura).original);
        const e = multiple ? E.alternarExtra(cat, base, p.id) : E.elegirPieza(cat, base, p.id);
        return { rotulo: `${p.nombre} (${p.rumbo === 'sube' ? '↑' : '↓'}${p.especial ? ', especial' : ''})`, svg: Juego.renderizarPersonaje(cat, e, { glow: E.glow(cat, e) }), vb: cat.viewBox };
      });
    }, id);
    const celdas = items.map(({ rotulo, svg }) => `<div><p class="rotulo">${rotulo}</p><div style="width:300px;height:686px;background:#B29BD0">${svg.replace('<svg ', '<svg style="width:100%;height:100%" ')}</div></div>`).join('');
    await page.setViewport({ width: 6 * 324 + 24, height: 900, deviceScaleFactor: 1 });
    await page.setContent(`<style>${ESTILO} body{background:#2b2b2b}</style><div style="display:grid;grid-template-columns:repeat(6,300px);gap:24px;padding:24px">${celdas}</div>`);
    await page.screenshot({ path: path.join(SALIDA, `piezas-${id}.png`), fullPage: true });
  });
};

// Todas las capturas seguidas.
capturas.todo = async () => {
  for (const n of ['antes', 'cara', 'manos', 'pelo', 'ropa', 'unas-lentes', 'extras', 'caras', 'desastre', 'pantalla', 'final', 'bloqueo', 'parecido-todos']) {
    console.log(`→ ${n}`);
    await capturas[n]();
  }
  for (const id of ['valeria', 'mateo', 'daniela', 'sebastian', 'jefa', 'senor-fideos']) {
    console.log(`→ piezas ${id}`);
    await capturas.piezas(id);
  }
};

const nombre = process.argv[2];
if (!capturas[nombre]) {
  console.error(`Uso: node tests/capturar.mjs <${Object.keys(capturas).join('|')}>`);
  process.exit(1);
}
fs.mkdirSync(SALIDA, { recursive: true });
await capturas[nombre]();
console.log(`Listo: ${SALIDA}`);
