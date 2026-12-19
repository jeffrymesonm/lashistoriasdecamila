// navegador.mjs — escenarios de prueba en Chrome sin ventana.
// Uso: npm run test:navegador            (todos)
//      node tests/navegador.mjs carga    (solo los escenarios cuyo nombre contiene "carga")
// Cada escenario corre en un contexto de navegador nuevo (localStorage vacío) y falla si la página
// produce un error de JavaScript o un console.error.

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => fs.existsSync(p));
if (!CHROME) {
  console.error('No encontré Chrome ni Edge en las rutas habituales.');
  process.exit(1);
}

const escenarios = [];
const escenario = (nombre, fn) => escenarios.push({ nombre, fn });

// Las fuentes de Google se cortan para que las pruebas no dependan de internet.
const HOSTS_BLOQUEADOS = /fonts\.(googleapis|gstatic)\.com/;

// ───────────────────────────── escenarios ─────────────────────────────

escenario('carga', async ({ abrir }) => {
  const page = await abrir('index.html');
  assert.match(await page.title(), /Glow-up de Camila/);
  const instagram = await page.evaluate(() => globalThis.Juego && Juego.config && Juego.config.INSTAGRAM_URL);
  assert.equal(instagram, 'https://instagram.com/camiglowup1');
});

escenario('camila-antes', async ({ abrir }) => {
  const page = await abrir('index.html');
  const r = await page.evaluate(() => {
    const cat = Juego.catalogo;
    const svg = Juego.renderizarPersonaje(cat, Juego.estado.estadoInicial(cat));
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const error = doc.querySelector('parsererror');
    document.body.insertAdjacentHTML('beforeend', `<div id="prueba" style="position:absolute;left:0;top:0;width:560px;height:1280px">${svg}</div>`);
    const el = document.querySelector('#prueba svg');
    const fuera = [];
    for (const g of el.querySelectorAll(':scope > g[data-capa]')) {
      const b = g.getBBox();
      if (b.x < -2 || b.y < -2 || b.x + b.width > 562 || b.y + b.height > 1282) {
        fuera.push(`${g.dataset.capa}: ${[b.x, b.y, b.width, b.height].map(Math.round).join(',')}`);
      }
    }
    return {
      errorXml: error ? error.textContent : null,
      dedos: el.querySelectorAll('[data-dedo]').length,
      pajaritos: el.querySelectorAll('[data-pajarito]').length,
      lapices: el.querySelectorAll('[data-lapiz]').length,
      lentes: el.querySelectorAll('[data-lente]').length,
      unas: el.querySelectorAll('[data-una]').length,
      fuera,
    };
  });
  assert.equal(r.errorXml, null, 'el SVG debe ser XML válido');
  assert.equal(r.dedos, 10, 'cinco dedos por mano');
  assert.equal(r.pajaritos, 1);
  assert.equal(r.lapices, 1);
  assert.equal(r.lentes, 2);
  assert.equal(r.unas, 10);
  assert.deepEqual(r.fuera, [], 'ninguna capa debe salirse del viewBox');
});

escenario('pelo', async ({ abrir }) => {
  const page = await abrir('index.html');
  const resultados = await page.evaluate(() => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    const salida = [];
    for (const pieza of Juego.piezasDe(cat, 'pelo')) {
      for (const color of pieza.colores) {
        let estado = E.estadoInicial(cat);
        if (pieza.especial) estado = E.desbloquear(cat, estado, pieza.id);
        estado = E.elegirPieza(cat, estado, pieza.id, color);
        const svg = Juego.renderizarPersonaje(cat, estado);
        const error = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror');
        document.body.insertAdjacentHTML('beforeend', `<div id="prueba" style="position:absolute;left:0;top:0;width:560px;height:1280px">${svg}</div>`);
        const el = document.querySelector('#prueba svg');
        const fuera = [];
        for (const g of el.querySelectorAll(':scope > g[data-capa]')) {
          const b = g.getBBox();
          if (b.x < -2 || b.y < -2 || b.x + b.width > 562 || b.y + b.height > 1282) fuera.push(g.dataset.capa);
        }
        const pajaros = el.querySelectorAll('[data-pajarito]');
        salida.push({
          id: pieza.id,
          color,
          error: error ? error.textContent : null,
          fuera,
          lapices: el.querySelectorAll('[data-lapiz]').length,
          pajaros: pajaros.length,
          pajaroY: pajaros.length ? Math.round(pajaros[0].getBoundingClientRect().top) : null,
        });
        document.querySelector('#prueba').remove();
      }
    }
    return salida;
  });
  assert.equal(resultados.length, 48, '8 peinados × 6 colores');
  for (const r of resultados) {
    const q = `${r.id} ${r.color}`;
    assert.equal(r.error, null, `${q}: SVG válido`);
    assert.deepEqual(r.fuera, [], `${q}: capas dentro del viewBox`);
    assert.equal(r.lapices, r.id === 'mono-lapiz' ? 1 : 0, `${q}: lápices`);
    assert.equal(r.pajaros, 1, `${q}: un solo pajarito`);
    if (r.id === 'mono-lapiz') assert.ok(r.pajaroY < 100, `${q}: el pajarito va sobre el moño (y=${r.pajaroY})`);
    else assert.ok(r.pajaroY > 480, `${q}: el pajarito va en el hombro (y=${r.pajaroY})`);
  }
});

escenario('ropa', async ({ abrir }) => {
  const page = await abrir('index.html');
  const r = await page.evaluate(() => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    const ropas = Juego.piezasDe(cat, 'ropa');
    const calzados = Juego.piezasDe(cat, 'zapatos');
    // pares ropa×zapatos con colores de fábrica; cada color de ropa con zapatos originales; cada color de zapatos con ropa original
    const combos = [];
    for (const a of ropas) for (const b of calzados) combos.push([a, a.colores[0], b, b.colores[0]]);
    for (const a of ropas) for (const c of a.colores) combos.push([a, c, calzados[0], calzados[0].colores[0]]);
    for (const b of calzados) for (const c of b.colores) combos.push([ropas[0], ropas[0].colores[0], b, c]);
    const salida = [];
    for (const [a, ca, b, cb] of combos) {
      let estado = E.estadoInicial(cat);
      for (const p of [a, b]) if (p.especial) estado = E.desbloquear(cat, estado, p.id);
      estado = E.elegirPieza(cat, estado, a.id, ca);
      estado = E.elegirPieza(cat, estado, b.id, cb);
      const svg = Juego.renderizarPersonaje(cat, estado);
      const error = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror');
      document.body.insertAdjacentHTML('beforeend', '<div id="prueba" style="position:absolute;left:0;top:0;width:560px;height:1280px">' + svg + '</div>');
      const el = document.querySelector('#prueba svg');
      const fuera = [];
      for (const g of el.querySelectorAll(':scope > g[data-capa]')) {
        const bb = g.getBBox();
        if (bb.x < -2 || bb.y < -2 || bb.x + bb.width > 562 || bb.y + bb.height > 1282) fuera.push(g.dataset.capa + ':' + [bb.x, bb.y, bb.width, bb.height].map(Math.round).join(','));
      }
      salida.push({ q: a.id + ' ' + ca + ' + ' + b.id + ' ' + cb, error: error ? error.textContent : null, fuera, dedos: el.querySelectorAll('[data-dedo]').length, unas: el.querySelectorAll('[data-una]').length });
      document.querySelector('#prueba').remove();
    }
    return salida;
  });
  assert.ok(r.length >= 28 + 42 + 24, 'combinaciones probadas: ' + r.length);
  for (const x of r) {
    assert.equal(x.error, null, x.q + ': SVG válido');
    assert.deepEqual(x.fuera, [], x.q + ': dentro del viewBox');
    assert.equal(x.dedos, 10, x.q + ': diez dedos');
    assert.equal(x.unas, 10, x.q + ': diez uñas');
  }
});

escenario('unas-lentes', async ({ abrir }) => {
  const page = await abrir('index.html');
  const r = await page.evaluate(() => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    const salida = [];
    const probar = (etiqueta, estado) => {
      const svg = Juego.renderizarPersonaje(cat, estado);
      const error = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror');
      document.body.insertAdjacentHTML('beforeend', '<div id="prueba" style="position:absolute;left:0;top:0;width:560px;height:1280px">' + svg + '</div>');
      const el = document.querySelector('#prueba svg');
      const fuera = [];
      for (const g of el.querySelectorAll(':scope > g[data-capa]')) {
        const bb = g.getBBox();
        if (bb.x < -2 || bb.y < -2 || bb.x + bb.width > 562 || bb.y + bb.height > 1282) fuera.push(g.dataset.capa);
      }
      salida.push({ q: etiqueta, error: error ? error.textContent : null, fuera, dedos: el.querySelectorAll('[data-dedo]').length, unas: el.querySelectorAll('[data-una]').length, lentes: el.querySelectorAll('[data-lente]').length });
      document.querySelector('#prueba').remove();
    };
    for (const ranura of ['unas', 'lentes', 'ojos']) {
      for (const p of Juego.piezasDe(cat, ranura)) {
        for (const c of p.colores || [undefined]) {
          probar(ranura + ' ' + p.id + ' ' + c, E.elegirPieza(cat, E.estadoInicial(cat), p.id, c));
        }
      }
    }
    return salida;
  });
  assert.ok(r.length >= 24 + 25 + 6, 'combinaciones probadas: ' + r.length);
  for (const x of r) {
    assert.equal(x.error, null, x.q + ': SVG válido');
    assert.deepEqual(x.fuera, [], x.q + ': dentro del viewBox');
    assert.equal(x.dedos, 10, x.q + ': diez dedos');
    assert.equal(x.unas, 10, x.q + ': diez uñas');
    // (Review Focus 4) nunca más de un par de lentes; ninguno con "ninguno"
    const esperados = x.q.startsWith('lentes ninguno') ? 0 : 2;
    assert.equal(x.lentes, esperados, x.q + ': lentes');
  }
});

escenario('extras', async ({ abrir }) => {
  const page = await abrir('index.html');
  const r = await page.evaluate(() => {
    const cat = Juego.catalogo;
    const E = Juego.estado;
    const salida = [];
    const probar = (etiqueta, estado) => {
      const svg = Juego.renderizarPersonaje(cat, estado);
      const error = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror');
      document.body.insertAdjacentHTML('beforeend', '<div id="prueba" style="position:absolute;left:0;top:0;width:560px;height:1280px">' + svg + '</div>');
      const el = document.querySelector('#prueba svg');
      const fuera = [];
      for (const g of el.querySelectorAll(':scope > g[data-capa]')) {
        const bb = g.getBBox();
        if (bb.x < -2 || bb.y < -2 || bb.x + bb.width > 562 || bb.y + bb.height > 1282) fuera.push(g.dataset.capa);
      }
      salida.push({ q: etiqueta, error: error ? error.textContent : null, fuera, pajaros: el.querySelectorAll('[data-pajarito]').length, dedos: el.querySelectorAll('[data-dedo]').length });
      document.querySelector('#prueba').remove();
    };
    // cada extra con cada color, sobre el look "antes"
    for (const p of Juego.piezasDe(cat, 'extras')) {
      for (const c of p.colores || [null]) {
        let e = E.estadoInicial(cat);
        if (!Object.hasOwn(e.extras, p.id)) e = E.alternarExtra(cat, e, p.id);
        if (p.colores) e = E.colorearPieza(cat, e, p.id, c);
        probar('extra ' + p.id + ' ' + c, e);
      }
    }
    // cada peinado con pajarito encendido/apagado y con gorro (Review Focus 4: nunca dos pajaritos)
    for (const h of Juego.piezasDe(cat, 'pelo')) {
      for (const pajaro of [true, false]) {
        for (const gorro of [true, false]) {
          let e = E.estadoInicial(cat);
          if (h.especial) e = E.desbloquear(cat, e, h.id);
          e = E.elegirPieza(cat, e, h.id);
          if (!pajaro) e = E.alternarExtra(cat, e, 'pajarito');
          if (gorro) e = E.alternarExtra(cat, e, 'gorro');
          probar('peinado ' + h.id + (pajaro ? ' +pajarito' : ' -pajarito') + (gorro ? ' +gorro' : ''), e);
        }
      }
    }
    return salida;
  });
  assert.ok(r.length >= 20 + 24, 'combinaciones probadas: ' + r.length);
  for (const x of r) {
    assert.equal(x.error, null, x.q + ': SVG válido');
    assert.deepEqual(x.fuera, [], x.q + ': dentro del viewBox');
    assert.equal(x.dedos, 10, x.q + ': diez dedos');
    if (x.q.startsWith('peinado')) assert.equal(x.pajaros, x.q.includes('+pajarito') ? 1 : 0, x.q + ': pajaritos');
  }
});

// ─────────── pantalla de juego ───────────

const visible = (page, selector) =>
  page.$eval(selector, (el) => !el.hidden && getComputedStyle(el).display !== 'none');
const texto = (page, selector) => page.$eval(selector, (el) => el.textContent.trim());
// Desde la pantalla de escoger personaje, entra al vestidor de Camila.
const aCamila = async (page) => {
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  await page.click('#tarjetas [data-personaje="camila"]');
  await page.waitForSelector('#pantalla-juego:not([hidden])');
};
// "¡Jugar!" → pantalla de escoger → la tarjeta del personaje → vestidor.
const empezar = async (page, id = 'camila') => {
  await page.click('#boton-jugar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  await page.click(`#tarjetas [data-personaje="${id}"]`);
  await page.waitForSelector('#pantalla-juego:not([hidden])');
};
const CLAVE = 'glowup-camila:v1';

escenario('inicio', async ({ abrir }) => {
  const page = await abrir('index.html');
  assert.equal(await visible(page, '#pantalla-inicio'), true);
  assert.equal(await visible(page, '#pantalla-juego'), false);
  await empezar(page);
  assert.equal(await visible(page, '#pantalla-inicio'), false);
  assert.equal(await visible(page, '#pantalla-juego'), true);
  assert.equal(await texto(page, '#texto-glow'), '0%');
  assert.equal(await page.$eval('#barra-glow', (el) => el.getAttribute('aria-valuenow')), '0');
});

escenario('barra-dos-lados', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  const aria = (atributo) => page.$eval('#barra-glow', (el, a) => el.getAttribute(a), atributo);
  assert.equal(await aria('aria-valuemin'), '-100');
  assert.equal(await aria('aria-valuemax'), '100');
  await page.click('[data-pieza="trenza"]');
  assert.equal(await texto(page, '#rotulo-glow'), 'GLOW-UP');
  assert.equal(await texto(page, '#texto-glow'), '20%');
  assert.equal(await aria('aria-valuenow'), '20');
  assert.equal(await aria('aria-valuetext'), 'Glow-up 20 %');
  await page.click('[data-pieza="mono-lapiz"]');
  await page.click('#boton-listo');
  await page.waitForSelector('#pantalla-final:not([hidden])');
  assert.equal(await texto(page, '#titulo-final'), '¡Tal cual!');
});

escenario('caras', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await page.click('#pestanas [data-pestana="cara"]');
  const caras = await page.$$eval('#piezas [data-pieza]', (els) => els.map((e) => e.dataset.pieza));
  assert.deepEqual(caras, ['auto', 'cansada', 'sorprendida', 'enojada', 'dolor', 'fideos', 'sonrisa']);
  for (const id of caras) {
    await page.click(`[data-pieza="${id}"]`);
    assert.equal(await page.$eval(`[data-pieza="${id}"]`, (el) => el.getAttribute('aria-pressed')), 'true', id);
    assert.equal(await texto(page, '#texto-glow'), '0%', `${id} no mueve la barra`);
    assert.equal(await page.$$eval('#escenario [data-boca]', (els) => els.length), 1, `${id}: una boca`);
  }
});

escenario('cambiar-pelo', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  const antes = await page.$eval('#escenario', (el) => el.innerHTML);
  await page.click('[data-pieza="suelto-brillante"]');
  const despues = await page.$eval('#escenario', (el) => el.innerHTML);
  assert.notEqual(antes, despues, 'el escenario debe cambiar');
  assert.equal(await texto(page, '#texto-glow'), '20%');
  assert.equal(await page.$eval('#barra-glow', (el) => el.getAttribute('aria-valuenow')), '20');
  assert.equal(await page.$eval('[data-pieza="suelto-brillante"]', (el) => el.getAttribute('aria-pressed')), 'true');
  assert.equal(await page.$eval('[data-pieza="mono-lapiz"]', (el) => el.getAttribute('aria-pressed')), 'false');
});

escenario('color', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await page.click('[data-pieza="suelto-brillante"]');
  const antes = await page.$eval('#escenario', (el) => el.innerHTML);
  const colores = await page.$$eval('#colores [data-color]', (els) => els.map((e) => e.dataset.color));
  assert.equal(colores.length, 6, 'seis colores de pelo');
  await page.click('#colores [data-color]:nth-child(3)');
  assert.notEqual(await page.$eval('#escenario', (el) => el.innerHTML), antes, 'el color debe cambiar el dibujo');
  assert.equal(await texto(page, '#texto-glow'), '20%', 'cambiar solo el color no cambia el glow-up');
  assert.equal(await page.$eval('#colores [data-color]:nth-child(3)', (el) => el.getAttribute('aria-pressed')), 'true');
});

escenario('guardado', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await page.click('[data-pieza="trenza"]');
  await page.reload({ waitUntil: 'load' });
  await empezar(page);
  assert.equal(await page.$eval('[data-pieza="trenza"]', (el) => el.getAttribute('aria-pressed')), 'true');
  assert.equal(await texto(page, '#texto-glow'), '20%');
});

// (Review Focus 1) guardado corrupto o con ids desconocidos: arranca con el look "antes", sin errores
for (const [nombre, valor] of [['json-roto', '{roto'], ['id-desconocido', JSON.stringify({ piezas: { pelo: { id: 'fantasma', color: '#000000' } }, desbloqueadas: [] })]]) {
  escenario(`guardado-${nombre}`, async ({ abrir }) => {
    const page = await abrir('index.html', {
      antes: (p) => p.evaluateOnNewDocument((k, v) => localStorage.setItem(k, v), CLAVE, valor),
    });
    await empezar(page);
    assert.equal(await page.$eval('[data-pieza="mono-lapiz"]', (el) => el.getAttribute('aria-pressed')), 'true');
    assert.equal(await texto(page, '#texto-glow'), '0%');
  });
}

// (Review Focus 1) almacenamiento que lanza error (navegadores dentro de apps): el juego funciona sin guardar
escenario('sin-almacenamiento', async ({ abrir }) => {
  const page = await abrir('index.html', {
    antes: (p) => p.evaluateOnNewDocument(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } });
    }),
  });
  await empezar(page);
  await page.click('[data-pieza="coleta-alta"]');
  assert.equal(await texto(page, '#texto-glow'), '20%');
});

escenario('pestanas', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  const pestanas = await page.$$eval('#pestanas [data-pestana]', (els) => els.map((e) => e.dataset.pestana));
  assert.deepEqual(pestanas, ['pelo', 'cara', 'ropa', 'unas', 'lentes', 'extras']);
  for (const id of pestanas) {
    await page.click(`#pestanas [data-pestana="${id}"]`);
    const piezas = await page.$$eval('#piezas [data-pieza]', (els) => els.length);
    assert.ok(piezas >= 1, `la pestaña ${id} debe mostrar al menos una pieza`);
    assert.equal(await page.$eval(`#pestanas [data-pestana="${id}"]`, (el) => el.getAttribute('aria-selected')), 'true');
  }
});

// ─────────── pantalla final y compartir ───────────

const irAlFinal = async (page) => {
  await empezar(page);
  await page.click('[data-pieza="trenza"]');
  await page.click('#boton-listo');
  await page.waitForSelector('#pantalla-final:not([hidden])');
};

escenario('final', async ({ abrir }) => {
  const page = await abrir('index.html');
  await irAlFinal(page);
  assert.equal(await visible(page, '#pantalla-juego'), false);
  assert.equal(await texto(page, '#titulo-final'), '¡Glow-up al 20 %!');
  assert.equal(await texto(page, '#nombre-final'), 'Camila');
  assert.equal(await page.$eval('#enlace-historia', (el) => el.getAttribute('href')), '../capitulos/leer.html?utm_source=juego');
  assert.equal(await page.$eval('#enlace-instagram', (el) => el.getAttribute('href')), 'https://instagram.com/camiglowup1?utm_source=juego');
  assert.equal(await page.$eval('#camila-final svg', (el) => el.querySelectorAll('[data-capa]').length), 14, 'Camila dibujada en la pantalla final (14 capas)');
});

escenario('imagen', async ({ abrir }) => {
  const page = await abrir('index.html');
  const r = await page.evaluate(async () => {
    const cat = Juego.catalogo;
    const svg = Juego.renderizarPersonaje(cat, Juego.estado.estadoInicial(cat));
    const blob = await Juego.compartir.crearImagenLook(svg, { texto: 'ejemplo.com/juego', glow: 20 });
    const mapa = await createImageBitmap(blob);
    return { tipo: blob.type, ancho: mapa.width, alto: mapa.height, bytes: blob.size };
  });
  assert.equal(r.tipo, 'image/png');
  assert.equal(r.ancho, 1080);
  assert.equal(r.alto, 1350);
  assert.ok(r.bytes > 5000, 'la imagen no debe estar vacía (' + r.bytes + ' bytes)');
});

escenario('volver', async ({ abrir }) => {
  const page = await abrir('index.html');
  await irAlFinal(page);
  await page.click('#boton-volver');
  await page.waitForSelector('#pantalla-juego:not([hidden])');
  assert.equal(await visible(page, '#pantalla-final'), false);
  assert.equal(await texto(page, '#texto-glow'), '20%');
  assert.equal(await page.$eval('[data-pieza="trenza"]', (el) => el.getAttribute('aria-pressed')), 'true');
});

// (Review Focus: compartir no disponible o cancelado → descarga o se ignora, sin error visible)
escenario('compartir-sin-api', async ({ abrir }) => {
  const page = await abrir('index.html', {
    antes: (p) => p.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'share', { value: undefined });
      Object.defineProperty(navigator, 'canShare', { value: undefined });
    }),
  });
  await irAlFinal(page);
  await page.click('#boton-compartir');
  await page.waitForFunction(() => document.getElementById('mensaje-final').textContent.trim().length > 0, { timeout: 15000 });
  assert.equal(await page.$eval('#boton-compartir', (el) => el.disabled), false);
  // en navegadores donde la descarga no funciona (apps de Instagram o TikTok) la persona puede guardar la imagen a mano
  assert.match(await page.$eval('#vista-previa', (el) => el.src), /^blob:/, 'se muestra la imagen');
  assert.match(await texto(page, '#mensaje-final'), /mantén presionada/i);
});

escenario('compartir-cancelado', async ({ abrir }) => {
  const page = await abrir('index.html', {
    antes: (p) => p.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'canShare', { value: () => true });
      Object.defineProperty(navigator, 'share', { value: () => Promise.reject(Object.assign(new Error('cancelado'), { name: 'AbortError' })) });
    }),
  });
  await irAlFinal(page);
  await page.click('#boton-compartir');
  await page.waitForFunction(() => !document.getElementById('boton-compartir').disabled, { timeout: 15000 });
  assert.equal(await texto(page, '#mensaje-final'), '');
});

// ─────────── anuncios en la interfaz ───────────

const SIMULADOS = '?anuncios-simulados';
const hayAnuncio = (page) => page.$('#anuncio-simulado').then((e) => e !== null);
const cerrarAnuncio = async (page) => {
  await page.waitForSelector('#anuncio-simulado');
  await page.click('#boton-cerrar-anuncio');
  await page.waitForFunction(() => !document.getElementById('anuncio-simulado'));
};
const esperarAnuncio = (page, paso) =>
  page.waitForSelector('#anuncio-simulado', { timeout: 5000 }).catch(() => { throw new Error(`no apareció el anuncio al tocar ${paso}`); });
const irARopa = (page) => page.click('#pestanas [data-pestana="ropa"]');
const etiqueta = (page, id) => page.$eval(`[data-pieza="${id}"]`, (el) => el.getAttribute('aria-label'));
const presionada = (page, id) => page.$eval(`[data-pieza="${id}"]`, (el) => el.getAttribute('aria-pressed'));

escenario('produccion-sin-anuncio', async ({ abrir }) => {
  const page = await abrir('index.html');
  const t0 = Date.now();
  await page.click('#boton-jugar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])', { timeout: 500 });
  assert.ok(Date.now() - t0 < 500, 'el juego debe abrir de inmediato');
  assert.equal(await hayAnuncio(page), false, 'a un visitante real nunca se le muestra el anuncio de mentira');
  await aCamila(page);
  await irARopa(page);
  assert.match(await etiqueta(page, 'novia'), /bloqueada/);
  assert.ok(await page.$('[data-pieza="novia"] .candado'), 'la pieza especial lleva candado');
  await page.click('[data-pieza="novia"]');
  assert.equal(await visible(page, '#dialogo-desbloqueo'), true);
  assert.equal(await texto(page, '#boton-desbloquear'), 'Desbloquear', 'sin anuncios no se promete un anuncio');
  await page.click('#boton-desbloquear');
  await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
  assert.equal(await presionada(page, 'novia'), 'true', 'sin anuncio disponible la pieza se desbloquea gratis y se pone');
  assert.doesNotMatch(await etiqueta(page, 'novia'), /bloqueada/);
  assert.equal(await hayAnuncio(page), false);
  // el desbloqueo persiste con el look
  await page.reload({ waitUntil: 'load' });
  await empezar(page);
  await irARopa(page);
  assert.equal(await presionada(page, 'novia'), 'true');
  assert.doesNotMatch(await etiqueta(page, 'novia'), /bloqueada/);
});

escenario('simulado-inicio', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await page.waitForSelector('#anuncio-simulado');
  assert.equal(await visible(page, '#pantalla-juego'), false, 'el juego espera a que termine el anuncio');
  assert.match(await texto(page, '#anuncio-simulado'), /Aquí va el anuncio/);
  assert.equal(await texto(page, '#boton-jugar'), 'Cargando…');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])', { timeout: 6000 });
  assert.equal(await hayAnuncio(page), false);
  assert.equal(await texto(page, '#boton-jugar'), '¡Jugar!');
});

escenario('simulado-premio-cerrado', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await aCamila(page);
  await irARopa(page);
  await page.click('[data-pieza="novia"]');
  // (revisión final) con anuncios activos la ventana avisa que se verá un anuncio
  assert.match(await texto(page, '#boton-desbloquear'), /anuncio/i);
  assert.match(await texto(page, '#texto-desbloqueo'), /anuncio/i);
  await page.click('#boton-desbloquear');
  await cerrarAnuncio(page);
  assert.match(await etiqueta(page, 'novia'), /bloqueada/, 'cerrar el anuncio antes de tiempo deja la pieza bloqueada');
  assert.equal(await presionada(page, 'novia'), 'false');
  assert.ok((await texto(page, '#mensaje-desbloqueo')).length > 0, 'mensaje amable');
  assert.equal(await page.$eval('#boton-desbloquear', (el) => el.disabled), false);
});

escenario('simulado-premio-visto', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await aCamila(page);
  await irARopa(page);
  await page.click('[data-pieza="novia"]');
  await page.click('#boton-desbloquear');
  await page.waitForSelector('#anuncio-simulado');
  await page.waitForFunction(() => !document.getElementById('anuncio-simulado'), { timeout: 6000 });
  await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
  assert.equal(await presionada(page, 'novia'), 'true');
  assert.doesNotMatch(await etiqueta(page, 'novia'), /bloqueada/);
});

escenario('glow-down', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await page.click('[data-pieza="electrocutada"]');
  await page.click('#pestanas [data-pestana="extras"]');
  await page.click('[data-pieza="barro"]');
  assert.equal(await texto(page, '#rotulo-glow'), 'GLOW-DOWN');
  assert.equal(await page.$eval('#barra-glow', (el) => el.dataset.lado), 'abajo');
  assert.ok(Number(await page.$eval('#barra-glow', (el) => el.getAttribute('aria-valuenow'))) < 0);
  await page.click('#boton-listo');
  await page.waitForSelector('#pantalla-final:not([hidden])');
  assert.match(await texto(page, '#titulo-final'), /^¡Glow-down al \d+ %!$/);
});

escenario('botarga-desbloqueo', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await aCamila(page);
  await irARopa(page);
  assert.match(await etiqueta(page, 'botarga'), /bloqueada/);
  await page.click('[data-pieza="botarga"]');
  await page.click('#boton-desbloquear');
  await page.waitForSelector('#anuncio-simulado');
  await page.waitForFunction(() => !document.getElementById('anuncio-simulado'), { timeout: 6000 });
  await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
  assert.equal(await presionada(page, 'botarga'), 'true');
  assert.equal(await page.$$eval('#escenario [data-botarga]', (els) => els.length), 1);
});

// (Review Focus 2) un anuncio de Google que nunca termina (Google listo pero sin adBreakDone) no congela el juego
escenario('google-colgado', async ({ abrir }) => {
  const page = await abrir('index.html', { antes: (p) => p.evaluateOnNewDocument(() => { window.adBreak = () => {}; window.adConfig = (o) => { if (o && o.onReady) o.onReady(); }; }) });
  const t0 = Date.now();
  await page.click('#boton-jugar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])', { timeout: 12000 });
  const espera = Date.now() - t0;
  assert.ok(espera >= 7500 && espera < 10000, `debe seguir al cumplirse el tiempo límite de 8 s (${espera} ms)`);
});

// Bloqueador de anuncios: adBreak existe (el fragmento de Google lo define) pero la biblioteca nunca avisa que está lista.
// El juego no se queda 8 s con el botón muerto: avisa "Cargando…" y sigue en ~1,5 s.
escenario('google-bloqueado', async ({ abrir }) => {
  const page = await abrir('index.html', { antes: (p) => p.evaluateOnNewDocument(() => { window.adBreak = () => {}; window.adConfig = () => {}; }) });
  const t0 = Date.now();
  await page.click('#boton-jugar');
  assert.equal(await texto(page, '#boton-jugar'), 'Cargando…', 'el botón avisa que está esperando');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])', { timeout: 6000 });
  const espera = Date.now() - t0;
  assert.ok(espera >= 1300 && espera < 4000, `debe seguir en cuanto vence la espera de 1,5 s (${espera} ms)`);
  assert.equal(await texto(page, '#boton-jugar'), '¡Jugar!', 'el botón vuelve a su texto');
});

// Cerrar la ventana de desbloqueo mientras el anuncio sigue pendiente no desbloquea nada, ni la pieza pedida ni otra, ni lanza errores
escenario('cancelar-con-anuncio-pendiente', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await aCamila(page);
  await irARopa(page);
  await page.click('[data-pieza="novia"]');
  await page.click('#boton-desbloquear');
  await page.waitForSelector('#anuncio-simulado');
  await page.$eval('#boton-cancelar-desbloqueo', (el) => el.click());
  await page.$eval('[data-pieza="tacones"]', (el) => el.click()); // pide otra pieza especial mientras el anuncio sigue
  await page.waitForFunction(() => !document.getElementById('anuncio-simulado'), { timeout: 6000 });
  await page.waitForFunction(() => !document.getElementById('boton-desbloquear').disabled);
  assert.match(await etiqueta(page, 'novia'), /bloqueada/, 'novia sigue bloqueada');
  assert.match(await etiqueta(page, 'tacones'), /bloqueada/, 'tacones sigue bloqueada: el anuncio era de la otra pieza');
});

// (revisión final) elegir una pieza no reinicia el desplazamiento de la fila ni quita el foco
escenario('piezas-scroll', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await irARopa(page);
  const antes = await page.$eval('[data-ranura="ropa"] .fila', (el) => { el.scrollLeft = el.scrollWidth; return el.scrollLeft; });
  assert.ok(antes > 50, `la fila de ropa necesita desplazarse (${antes})`);
  await page.click('[data-pieza="remendada"]'); // la última pieza libre: se ve al final de la fila
  const despues = await page.$eval('[data-ranura="ropa"] .fila', (el) => el.scrollLeft);
  assert.ok(Math.abs(despues - antes) <= 1, `la fila no debe volver al inicio (antes ${antes}, después ${despues})`);
  assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.dataset.pieza), 'remendada', 'el foco se queda en la pieza elegida');
});

// (Review Focus 3) doble toque con un anuncio pendiente: un solo anuncio y una sola vez adelante
escenario('doble-toque', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar', { count: 2 });
  await esperarAnuncio(page, 'Jugar');
  assert.equal((await page.$$('#anuncio-simulado')).length, 1, 'Jugar: un solo anuncio');
  await cerrarAnuncio(page);
  await aCamila(page);
  await page.click('#boton-listo', { count: 2 });
  await esperarAnuncio(page, 'Listo');
  assert.equal((await page.$$('#anuncio-simulado')).length, 1, 'Listo: un solo anuncio');
  await cerrarAnuncio(page);
  await page.waitForSelector('#pantalla-final:not([hidden])');
  await page.click('#boton-volver');
  await irARopa(page);
  await page.click('[data-pieza="novia"]');
  // dos toques seguidos al mismo botón (con clic real, el segundo caería sobre el "Cerrar" del anuncio, que sale en el mismo lugar)
  await page.$eval('#boton-desbloquear', (el) => { el.click(); el.click(); });
  await esperarAnuncio(page, 'Desbloquear');
  assert.equal((await page.$$('#anuncio-simulado')).length, 1, 'Desbloquear: un solo anuncio');
  await cerrarAnuncio(page);
});

// ─────────── arreglos de la versión 1 y descargar/compartir (Tarea 4) ───────────

escenario('dialogo-teclado', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await irARopa(page);
  await page.click('[data-pieza="novia"]');
  await page.waitForFunction(() => !document.getElementById('dialogo-desbloqueo').hidden);
  const foco = () => page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.dataset.pieza));
  assert.equal(await foco(), 'boton-desbloquear');
  await page.keyboard.press('Tab');
  assert.equal(await foco(), 'boton-cancelar-desbloqueo');
  await page.keyboard.press('Tab');
  assert.equal(await foco(), 'boton-desbloquear', 'el foco no sale de la ventana');
  await page.keyboard.down('Shift');
  await page.keyboard.press('Tab');
  await page.keyboard.up('Shift');
  assert.equal(await foco(), 'boton-cancelar-desbloqueo', 'Mayús+Tab también da la vuelta');
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#dialogo-desbloqueo', (el) => el.hidden), true, 'Escape cierra la ventana');
  assert.equal(await foco(), 'novia', 'el foco vuelve a la pieza que abrió la ventana');
});

escenario('colores-con-nombre', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await page.click('[data-pieza="trenza"]');
  const etiquetas = await page.$$eval('#colores [data-color]', (els) => els.map((e) => e.getAttribute('aria-label')));
  assert.ok(etiquetas.length >= 2);
  for (const e of etiquetas) assert.doesNotMatch(e, /#/);
  assert.equal(etiquetas[0], 'Castaño oscuro');
});

escenario('reiniciar', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await page.click('[data-pieza="trenza"]');
  await irARopa(page);
  await page.click('[data-pieza="botarga"]');
  await page.click('#boton-desbloquear');
  await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
  assert.equal(await presionada(page, 'botarga'), 'true');
  const glow = await texto(page, '#texto-glow');
  await page.click('#boton-reiniciar');
  await page.waitForFunction(() => !document.getElementById('dialogo-reiniciar').hidden);
  await page.click('#boton-cancelar-reinicio');
  assert.equal(await page.$eval('#dialogo-reiniciar', (el) => el.hidden), true);
  assert.equal(await texto(page, '#texto-glow'), glow, 'cancelar no cambia nada');
  await page.click('#boton-reiniciar');
  await page.click('#boton-confirmar-reinicio');
  assert.equal(await texto(page, '#texto-glow'), '0%');
  assert.equal(await presionada(page, 'hoodie-nubes'), 'true', 'vuelve a su look de la serie');
  assert.doesNotMatch(await etiqueta(page, 'botarga'), /bloqueada/, 'lo desbloqueado sigue desbloqueado');
});

escenario('meta', async ({ abrir }) => {
  const page = await abrir('index.html');
  const meta = (sel, attr = 'content') => page.$eval(sel, (el, a) => el.getAttribute(a), attr).catch(() => null);
  assert.ok((await meta('meta[name="description"]')) || '', 'descripción');
  assert.equal(await meta('link[rel="icon"]', 'href'), 'icono.svg');
  assert.match((await meta('meta[property="og:title"]')) || '', /lashistoriasdecamila/);
  assert.ok(await meta('meta[property="og:description"]'), 'og:description');
});

escenario('descargar', async ({ abrir }) => {
  const page = await abrir('index.html', {
    antes: (p) => p.evaluateOnNewDocument(() => {
      window.__descargas = [];
      HTMLAnchorElement.prototype.click = function () { if (this.download) window.__descargas.push({ nombre: this.download, href: this.href }); };
    }),
  });
  await irAlFinal(page);
  await page.click('#boton-descargar');
  await page.waitForFunction(() => window.__descargas.length > 0, { timeout: 15000 });
  const [d] = await page.evaluate(() => window.__descargas);
  assert.equal(d.nombre, 'glow-up-camila.png');
  assert.match(d.href, /^blob:/);
  assert.match(await page.$eval('#vista-previa', (el) => el.src), /^blob:/, 'se muestra la imagen para guardarla a mano');
  assert.match(await texto(page, '#mensaje-final'), /mantén presionada/i);
});

escenario('redes', async ({ abrir }) => {
  const page = await abrir('index.html');
  await irAlFinal(page);
  const enlace = (red) => page.$eval(`#redes [data-red="${red}"]`, (el) => ({ href: el.getAttribute('href'), target: el.target, rel: el.rel }));
  const wa = await enlace('whatsapp');
  assert.ok(wa.href.startsWith('https://wa.me/?text='));
  assert.ok(wa.href.includes(encodeURIComponent('¡Mira el glow-up que le hice a Camila!')));
  assert.ok(decodeURIComponent(wa.href).includes('utm_source=compartir'));
  assert.ok((await enlace('facebook')).href.startsWith('https://www.facebook.com/sharer/sharer.php?u='));
  assert.ok((await enlace('x')).href.startsWith('https://twitter.com/intent/tweet?text='));
  for (const red of ['whatsapp', 'facebook', 'x']) {
    const e = await enlace(red);
    assert.equal(e.target, '_blank');
    assert.match(e.rel, /noopener/);
  }
});

// ─────────── escoger personaje (Tarea 6) ───────────

const tarjetasDe = (page) => page.$$eval('#tarjetas [data-personaje]', (els) => els.map((e) => [e.dataset.personaje, e.dataset.candado === '1']));
const irASeleccion = async (page) => {
  await page.click('#boton-jugar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
};

escenario('seleccion', async ({ abrir }) => {
  const page = await abrir('index.html');
  await irASeleccion(page);
  assert.deepEqual(await tarjetasDe(page), [
    ['camila', false], ['valeria', false], ['daniela', false], ['jefa', false],
    ['mateo', true], ['sebastian', true], ['senor-fideos', true],
  ]);
});

// (Review Focus 5) cada personaje conserva su look; el final y la imagen son del personaje actual
escenario('cambiar-y-volver', async ({ abrir }) => {
  const page = await abrir('index.html', {
    antes: (p) => p.evaluateOnNewDocument(() => {
      window.__imagenes = [];
      document.addEventListener('DOMContentLoaded', () => {
        const original = window.Juego.compartir.crearImagenLook;
        window.Juego.compartir.crearImagenLook = (svg, op) => { window.__imagenes.push(op); return original(svg, op); };
      });
    }),
  });
  await empezar(page);
  await page.click('[data-pieza="trenza"]');
  await page.click('#boton-cambiar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  await page.click('#tarjetas [data-personaje="camila"]');
  await page.waitForSelector('#pantalla-juego:not([hidden])');
  assert.equal(await presionada(page, 'trenza'), 'true', 'Camila sigue con su trenza');
  await page.click('#boton-listo');
  await page.waitForSelector('#pantalla-final:not([hidden])');
  assert.equal(await texto(page, '#nombre-final'), 'Camila');
  await page.waitForFunction(() => window.__imagenes.length > 0);
  assert.equal((await page.evaluate(() => window.__imagenes.at(-1))).nombre, 'Camila');
  await page.click('#boton-otro');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
});

escenario('desbloquear-personaje', async ({ abrir, errores }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  await page.click('#tarjetas [data-personaje="mateo"]');
  await page.waitForFunction(() => !document.getElementById('dialogo-desbloqueo').hidden);
  assert.match(await texto(page, '#texto-desbloqueo'), /Mateo/);
  await page.click('#boton-desbloquear');
  await cerrarAnuncio(page); // la persona cierra el anuncio antes de tiempo: sigue con candado
  assert.deepEqual((await tarjetasDe(page)).find(([id]) => id === 'mateo'), ['mateo', true]);
  await page.click('#boton-desbloquear');
  await page.waitForSelector('#anuncio-simulado');
  await page.waitForFunction(() => !document.getElementById('anuncio-simulado'), { timeout: 6000 });
  await page.waitForFunction(() => !document.querySelector('#tarjetas [data-personaje="mateo"][data-candado="1"]'));
  await page.reload({ waitUntil: 'load' });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  assert.deepEqual((await tarjetasDe(page)).find(([id]) => id === 'mateo'), ['mateo', false], 'sigue desbloqueado al volver');
  // al desbloquearlo intenta entrar con Mateo; mientras sus archivos no existan (Tarea 8) la carga falla y lo avisa
  const esperados = errores.filter((e) => /ERR_FILE_NOT_FOUND/.test(e));
  for (const e of esperados) errores.splice(errores.indexOf(e), 1);
});

// (Review Focus 3) cerrar la ventana o tocar otra tarjeta con el anuncio pendiente: no se desbloquea nadie más
escenario('desbloquear-personaje-pendiente', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  await page.click('#tarjetas [data-personaje="mateo"]');
  await page.click('#boton-desbloquear');
  await page.waitForSelector('#anuncio-simulado');
  await page.evaluate(() => document.getElementById('boton-cancelar-desbloqueo').click());
  await page.evaluate(() => document.querySelector('#tarjetas [data-personaje="sebastian"]').click());
  await page.waitForFunction(() => !document.getElementById('anuncio-simulado'), { timeout: 6000 });
  await new Promise((r) => setTimeout(r, 200));
  const t = await tarjetasDe(page);
  assert.deepEqual(t.filter(([, candado]) => candado).map(([id]) => id), ['mateo', 'sebastian', 'senor-fideos']);
});

// (Review Focus 2) el archivo de un personaje no carga: aviso, se puede reintentar y los demás siguen
escenario('personaje-no-carga', async ({ abrir, errores }) => {
  const page = await abrir('index.html');
  await irASeleccion(page);
  await page.evaluate(() => { Juego.personajes.PERSONAJES.find((p) => p.id === 'valeria').archivos = ['personajes/no-existe/base.js']; });
  await page.click('#tarjetas [data-personaje="valeria"]');
  await page.waitForFunction(() => /No se pudo cargar a Valeria/.test(document.getElementById('mensaje-seleccion').textContent));
  assert.equal(await visible(page, '#pantalla-seleccion'), true);
  await page.click('#tarjetas [data-personaje="camila"]');
  await page.waitForSelector('#pantalla-juego:not([hidden])');
  // el archivo que no existe deja un error de carga esperado en la consola
  const esperados = errores.filter((e) => /ERR_FILE_NOT_FOUND/.test(e));
  for (const e of esperados) errores.splice(errores.indexOf(e), 1);
});

escenario('doble-toque-tarjeta', async ({ abrir }) => {
  const page = await abrir('index.html');
  await irASeleccion(page);
  await page.$eval('#tarjetas [data-personaje="camila"]', (el) => { el.click(); el.click(); });
  await page.waitForSelector('#pantalla-juego:not([hidden])');
  assert.equal(await page.$$eval('#escenario svg', (els) => els.length), 1);
});

escenario('velocidad', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const tiempos = await page.evaluate(() => {
    const t = [];
    for (let i = 0; i < 10; i++) {
      const b = document.querySelector(`[data-pieza="${i % 2 ? 'trenza' : 'coleta-alta'}"]`);
      const t0 = performance.now();
      b.click();
      t.push(performance.now() - t0);
    }
    return t.sort((a, b) => a - b);
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const mediana = (tiempos[4] + tiempos[5]) / 2;
  assert.ok(mediana <= 150, `mediana ${mediana.toFixed(0)} ms (límite 150)`);
});

// ─────────── personajes copiados de la serie (Tareas 7 a 12) ───────────

// Se agregan aquí a medida que existen sus archivos (los de anuncio se desbloquean gratis: no hay anuncios en las pruebas).
const PORTADOS = ['valeria', 'mateo', 'daniela', 'sebastian', 'jefa', 'senor-fideos'];

for (const id of PORTADOS) {
  escenario(`personaje-${id}`, async ({ abrir }) => {
    for (const [ancho, alto] of [[390, 844], [320, 568]]) {
      const page = await abrir('index.html', { ancho, alto });
      await page.click('#boton-jugar');
      await page.waitForSelector('#pantalla-seleccion:not([hidden])');
      await page.click(`#tarjetas [data-personaje="${id}"]`);
      if (await page.$eval('#dialogo-desbloqueo', (el) => !el.hidden)) await page.click('#boton-desbloquear');
      await page.waitForSelector(`#pantalla-juego:not([hidden]) #escenario svg[data-personaje="${id}"]`);
      assert.equal(await dentroDeLaVentana(page, '#escenario svg'), true, `${id} ${ancho}x${alto}: se ve completo`);
      assert.equal(await page.$$eval('#escenario [data-boca]', (els) => els.length), 1);
      await page.click('#pestanas [data-pestana="cara"]');
      const caras = await page.$$eval('#piezas [data-pieza]', (els) => els.map((e) => e.dataset.pieza));
      assert.ok(caras.length >= 5 && caras[0] === 'auto', `${id}: Automática y al menos 4 caras`);
      for (const c of caras) {
        await page.click(`[data-pieza="${c}"]`);
        assert.equal(await page.$$eval('#escenario [data-ojos]', (els) => els.length), 1, `${id} ${c}: un par de ojos`);
        assert.equal(await page.$$eval('#escenario [data-boca]', (els) => els.length), 1, `${id} ${c}: una boca`);
      }
      await page.close();
    }
  });
}

// Personajes con todas sus piezas (Tareas 13 a 18).
const CON_PIEZAS = ['valeria', 'mateo', 'daniela', 'sebastian', 'jefa', 'senor-fideos'];

const entrarCon = async (page, id) => {
  await page.click('#boton-jugar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  await page.click(`#tarjetas [data-personaje="${id}"]`);
  if (await page.$eval('#dialogo-desbloqueo', (el) => !el.hidden)) await page.click('#boton-desbloquear');
  await page.waitForSelector(`#pantalla-juego:not([hidden]) #escenario svg[data-personaje="${id}"]`);
};

// Toca, pestaña por pestaña, las piezas libres con el rumbo pedido (en extras, todas).
async function tocarRumbo(page, id, rumbo) {
  const plan = await page.evaluate((pid, rb) => {
    const cat = Juego.catalogos[pid];
    return cat.pestanas.map((t) => ({
      pestana: t.id,
      piezas: t.ranuras.flatMap((rid) => {
        const libres = cat.piezas.filter((p) => p.ranura === rid && p.rumbo === rb && !p.especial).map((p) => p.id);
        return rid === 'extras' ? libres : libres.slice(0, 1);
      }),
    }));
  }, id, rumbo);
  for (const { pestana, piezas } of plan) {
    await page.click(`#pestanas [data-pestana="${pestana}"]`);
    for (const pz of piezas) await page.click(`[data-pieza="${pz}"]`);
  }
}

for (const id of CON_PIEZAS) {
  escenario(`piezas-${id}`, async ({ abrir }) => {
    const page = await abrir('index.html');
    await entrarCon(page, id);
    await tocarRumbo(page, id, 'sube');
    assert.equal(await texto(page, '#rotulo-glow'), 'GLOW-UP');
    assert.equal(await texto(page, '#texto-glow'), '100%', `${id}: glow-up al 100 sin especiales`);
    await page.click('#boton-reiniciar');
    await page.click('#boton-confirmar-reinicio');
    await tocarRumbo(page, id, 'baja');
    assert.equal(await texto(page, '#rotulo-glow'), 'GLOW-DOWN');
    assert.equal(await texto(page, '#texto-glow'), '100%', `${id}: glow-down al 100 sin especiales`);
    await page.click('#pestanas [data-pestana="ropa"]');
    await page.click('[data-pieza="botarga"]');
    await page.click('#boton-desbloquear');
    await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
    assert.equal(await page.$$eval('#escenario [data-botarga]', (els) => els.length), 1);

    // combinaciones: XML válido, dentro del lienzo, un par de ojos y una boca, accesorios sin repetir
    const r = await page.evaluate((pid) => {
      const cat = Juego.catalogos[pid];
      const E = Juego.estado;
      const [vx, vy, vw, vh] = cat.viewBox.split(' ').map(Number);
      const salida = [];
      const probar = (q, e) => {
        const svg = Juego.renderizarPersonaje(cat, e, { glow: E.glow(cat, e) });
        const error = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror');
        document.body.insertAdjacentHTML('beforeend', '<div id="prueba" style="position:absolute;left:0;top:0;width:560px;height:1280px">' + svg + '</div>');
        const el = document.querySelector('#prueba svg');
        const fuera = [];
        for (const g of el.querySelectorAll(':scope > g[data-capa]')) {
          const b = g.getBBox();
          if (b.width && (b.x < vx - 2 || b.y < vy - 2 || b.x + b.width > vx + vw + 2 || b.y + b.height > vy + vh + 2)) fuera.push(g.dataset.capa);
        }
        const cuenta = (m) => el.querySelectorAll(`[${m}]`).length;
        salida.push({ q, error: error ? error.textContent : null, fuera, ojos: cuenta('data-ojos'), bocas: cuenta('data-boca'), botargas: cuenta('data-botarga') });
        document.querySelector('#prueba').remove();
      };
      const base = () => cat.piezas.filter((p) => p.especial).reduce((e, p) => E.desbloquear(cat, e, p.id), E.estadoInicial(cat));
      const de = (rid) => cat.piezas.filter((p) => p.ranura === rid);
      for (const pelo of de('pelo')) for (const ropa of de('ropa')) probar(`${pelo.id} + ${ropa.id}`, E.elegirPieza(cat, E.elegirPieza(cat, base(), pelo.id), ropa.id));
      for (const z of de('zapatos')) probar(z.id, E.elegirPieza(cat, base(), z.id));
      const originales = cat.ranuras.find((x) => x.id === 'extras').original;
      for (const x of de('extras')) if (!originales.includes(x.id)) probar(x.id, E.alternarExtra(cat, base(), x.id));
      let todos = base();
      for (const x of de('extras')) if (!originales.includes(x.id)) todos = E.alternarExtra(cat, todos, x.id);
      probar('todos los extras', todos);
      return salida;
    }, id);
    assert.ok(r.length >= 25, `${id}: combinaciones probadas ${r.length}`);
    for (const x of r) {
      assert.equal(x.error, null, `${id} ${x.q}: SVG válido`);
      assert.deepEqual(x.fuera, [], `${id} ${x.q}: dentro del lienzo`);
      assert.equal(x.ojos, 1, `${id} ${x.q}: un par de ojos`);
      assert.equal(x.bocas, 1, `${id} ${x.q}: una boca`);
      assert.ok(x.botargas <= 1, `${id} ${x.q}: una botarga como mucho`);
    }
  });
}

// ─────────── pulido: tamaños de pantalla, tono y recorrido completo ───────────

// TAMANOS_PRUEBA='[[200,400]]' permite probar a mano otros tamaños (para comprobar que la prueba detecta desbordes).
const TAMANOS = process.env.TAMANOS_PRUEBA ? JSON.parse(process.env.TAMANOS_PRUEBA) : [[320, 460], [320, 568], [360, 640], [390, 844], [1280, 800]];
const dentroDeLaVentana = (page, selector) =>
  page.$eval(selector, (el) => {
    const r = el.getBoundingClientRect();
    return r.left >= -0.5 && r.right <= window.innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= window.innerHeight + 0.5;
  });

// (Review Focus 5) pantalla de 320 px o PC ancha: todo visible y sin scroll horizontal
escenario('tamanos', async ({ abrir }) => {
  for (const [ancho, alto] of TAMANOS) {
    const q = `${ancho}x${alto}`;
    const page = await abrir('index.html', { ancho, alto });
    const sinScrollHorizontal = async (donde) =>
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${q}: ${donde} sin scroll horizontal`);

    await sinScrollHorizontal('inicio');
    assert.equal(await dentroDeLaVentana(page, '#boton-jugar'), true, `${q}: el botón Jugar se ve completo`);
    await empezar(page);
    await sinScrollHorizontal('juego');
    if (ancho <= 360) {
      const caben = await page.$$eval('#pestanas [data-pestana]', (els) => els.every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; }));
      assert.equal(caben, true, `${q}: las seis pestañas caben en la pantalla`);
    }
    for (const pestana of ['pelo', 'cara', 'ropa', 'unas', 'lentes', 'extras']) {
      await page.click(`#pestanas [data-pestana="${pestana}"]`);
      assert.equal(await dentroDeLaVentana(page, '#escenario svg'), true, `${q}: Camila se ve completa (pestaña ${pestana})`);
      assert.equal(await dentroDeLaVentana(page, '#boton-listo'), true, `${q}: el botón ¡Listo! se ve completo (pestaña ${pestana})`);
      await sinScrollHorizontal(`juego, pestaña ${pestana}`);
    }
    await page.click('#boton-listo');
    await page.waitForSelector('#pantalla-final:not([hidden])');
    await sinScrollHorizontal('final');
    assert.equal(await dentroDeLaVentana(page, '#boton-compartir'), true, `${q}: el botón Compartir se ve`);
    await page.close();
  }
});

escenario('tono', async ({ abrir }) => {
  const PROHIBIDAS = /\b(feo|fea|feos|feas|gorda|gordo|horrible|horribles|arreglar|arreglada|arreglado)\b/i;
  const page = await abrir('index.html');
  const recoger = () =>
    page.evaluate(() => {
      const partes = [document.body.innerText];
      for (const el of document.querySelectorAll('[aria-label],[title]')) partes.push(el.getAttribute('aria-label') || '', el.getAttribute('title') || '');
      for (const el of document.querySelectorAll('[hidden]')) partes.push(el.textContent);
      return partes.join('\n');
    });
  const textos = [await recoger()];
  await empezar(page);
  for (const pestana of ['pelo', 'cara', 'ropa', 'unas', 'lentes', 'extras']) {
    await page.click(`#pestanas [data-pestana="${pestana}"]`);
    textos.push(await recoger());
  }
  await page.click('#boton-listo');
  await page.waitForSelector('#pantalla-final:not([hidden])');
  textos.push(await recoger());
  const todo = textos.join('\n');
  assert.ok(todo.length > 500, 'se recogió el texto de todas las pantallas');
  assert.doesNotMatch(todo, PROHIBIDAS);
});

escenario('todo', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  for (const [pestana, pieza] of [['pelo', 'coleta-alta'], ['ropa', 'casual'], ['unas', 'largas'], ['lentes', 'gatito'], ['extras', 'lazo']]) {
    await page.click(`#pestanas [data-pestana="${pestana}"]`);
    await page.click(`[data-pieza="${pieza}"]`);
    assert.equal(await presionada(page, pieza), 'true', `${pieza} puesta`);
  }
  assert.equal(await texto(page, '#texto-glow'), '80%', 'pelo 20 + ropa 20 + uñas 10 + lentes 15 + extras 15');
  await page.click('#boton-listo');
  await page.waitForSelector('#pantalla-final:not([hidden])');
  assert.equal(await texto(page, '#titulo-final'), '¡Glow-up al 80 %!');
  await page.click('#boton-volver');
  await page.waitForSelector('#pantalla-juego:not([hidden])');
  assert.equal(await texto(page, '#texto-glow'), '80%', 'el look sigue al volver');
});

// ─────────── los 7 personajes: tono, tamaños y velocidad (Tarea 19) ───────────

const TODOS = ['camila', 'valeria', 'daniela', 'jefa', 'mateo', 'sebastian', 'senor-fideos'];

escenario('tono-personajes', async ({ abrir }) => {
  const PROHIBIDAS = /\b(feo|fea|feos|feas|gorda|gordo|horrible|horribles|arreglar|arreglada|arreglado)\b/i;
  for (const id of TODOS) {
    const page = await abrir('index.html');
    await entrarCon(page, id);
    const textos = [];
    const pestanas = await page.$$eval('#pestanas [data-pestana]', (els) => els.map((e) => e.dataset.pestana));
    for (const t of pestanas) {
      await page.click(`#pestanas [data-pestana="${t}"]`);
      textos.push(await page.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('[aria-label],[title]')].map((e) => `${e.getAttribute('aria-label') || ''} ${e.getAttribute('title') || ''}`)].join('\n')));
    }
    assert.doesNotMatch(textos.join('\n'), PROHIBIDAS, id);
    await page.close();
  }
});

escenario('tamanos-personajes', async ({ abrir }) => {
  for (const [ancho, alto] of [[320, 568], [390, 844], [1280, 800]]) {
    for (const id of TODOS) {
      const q = `${id} ${ancho}x${alto}`;
      const page = await abrir('index.html', { ancho, alto });
      await entrarCon(page, id);
      const caben = await page.$$eval('#pestanas [data-pestana]', (els) => els.every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; }));
      assert.equal(caben, true, `${q}: las pestañas caben`);
      const pestanas = await page.$$eval('#pestanas [data-pestana]', (els) => els.map((e) => e.dataset.pestana));
      for (const t of pestanas) {
        await page.click(`#pestanas [data-pestana="${t}"]`);
        assert.equal(await dentroDeLaVentana(page, '#escenario svg'), true, `${q}: se ve completo (${t})`);
        assert.equal(await dentroDeLaVentana(page, '#boton-listo'), true, `${q}: ¡Listo! visible (${t})`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${q}: sin scroll horizontal (${t})`);
      }
      await page.close();
    }
  }
});

escenario('velocidad-daniela', async ({ abrir }) => {
  const page = await abrir('index.html');
  await entrarCon(page, 'daniela');
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const tiempos = await page.evaluate(() => {
    const t = [];
    for (let i = 0; i < 10; i++) {
      const b = document.querySelector(`[data-pieza="${i % 2 ? 'ondas' : 'chongo'}"]`);
      const t0 = performance.now();
      b.click();
      t.push(performance.now() - t0);
    }
    return t.sort((x, y) => x - y);
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const mediana = (tiempos[4] + tiempos[5]) / 2;
  assert.ok(mediana <= 150, `daniela: mediana ${mediana.toFixed(0)} ms (límite 150)`);
});

// ─────────── hallazgos de la revisión jugando (Tarea 19) ───────────

escenario('volver-a-la-original', async ({ abrir }) => {
  const page = await abrir('index.html');
  await entrarCon(page, 'mateo');
  await page.click('#pestanas [data-pestana="ropa"]');
  await page.click('[data-pieza="camisa-elegante"]');
  await page.click('[data-pieza="sueter-mostaza"]');
  assert.equal(await texto(page, '#texto-glow'), '0%', 'el suéter vuelve con su color de la serie');
  await page.click('[data-pieza="chancletas"]');
  await page.click('[data-pieza="tenis-rojos"]');
  assert.equal(await texto(page, '#texto-glow'), '0%', 'los tenis vuelven con su color de la serie');
});

escenario('medalla-y-silbato', async ({ abrir }) => {
  const page = await abrir('index.html');
  await entrarCon(page, 'jefa');
  await page.click('#pestanas [data-pestana="ropa"]');
  await page.click('[data-pieza="chandal-dorado"]');
  await page.click('#boton-desbloquear');
  await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
  const choque = await page.evaluate(() => {
    const m = document.querySelector('#escenario [data-medalla]').getBoundingClientRect();
    const w = document.querySelector('#escenario [data-silbato]').getBoundingClientRect();
    return !(m.bottom < w.top || w.bottom < m.top || m.right < w.left || w.right < m.left);
  });
  assert.equal(choque, false, 'la medalla no tapa el silbato');
});

// Con la botarga puesta no se ve piel del torso entre los brazos (se miran puntos del pecho a la cintura).
escenario('botarga-tapa-el-torso', async ({ abrir }) => {
  for (const id of ['valeria', 'mateo', 'daniela', 'sebastian', 'jefa', 'senor-fideos']) {
    const page = await abrir('index.html');
    await entrarCon(page, id);
    await page.click('#pestanas [data-pestana="ropa"]');
    await page.click('[data-pieza="botarga"]');
    await page.click('#boton-desbloquear');
    await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
    const piel = await page.evaluate((pid) => {
      const geo = Juego.piezasDe[pid].geo;
      const svg = document.querySelector('#escenario svg');
      const m = svg.getScreenCTM();
      const malos = [];
      const a = geo.brazos.ancho / 2 + 8;
      for (let y = geo.cuelloY + 40; y <= geo.cintura.y; y += 25) {
        for (let x = geo.hombros.izq + a; x <= geo.hombros.der - a; x += 20) {
          const q = new DOMPoint(x, y).matrixTransform(m);
          const el = document.elementFromPoint(q.x, q.y);
          if (el && el.closest('[data-capa="cuerpo"]')) malos.push([Math.round(x), Math.round(y)]);
        }
      }
      return malos;
    }, id);
    assert.deepEqual(piel, [], `${id}: se ve piel del torso alrededor de la botarga`);
    await page.close();
  }
});

escenario('seleccion-320', async ({ abrir }) => {
  const page = await abrir('index.html', { ancho: 320, alto: 568 });
  await page.click('#boton-jugar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  const r = await page.$eval('#tarjetas', (el) => [el.scrollHeight, el.clientHeight]);
  assert.ok(r[0] <= r[1] + 1, `las tarjetas no van en una cajita con su propio scroll (${r[0]} > ${r[1]})`);
});

escenario('pestanas-320-texto', async ({ abrir }) => {
  const page = await abrir('index.html', { ancho: 320, alto: 568 });
  await empezar(page);
  const desbordan = await page.$$eval('#pestanas [data-pestana]', (els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.dataset.pestana));
  assert.deepEqual(desbordan, [], 'el texto de cada pestaña cabe en su botón');
});

escenario('redes-glow-down', async ({ abrir }) => {
  const page = await abrir('index.html');
  await empezar(page);
  await page.click('[data-pieza="electrocutada"]');
  await page.click('#boton-listo');
  await page.waitForSelector('#pantalla-final:not([hidden])');
  const wa = await page.$eval('#redes [data-red="whatsapp"]', (el) => decodeURIComponent(el.getAttribute('href')));
  assert.match(wa, /glow-down/, 'el texto para compartir dice glow-down');
});

// ─────────── revisión final ───────────

// Una carga que se queda colgada no congela la pantalla: tocar otra tarjeta gana, y la carga vieja ya no entra.
escenario('carga-colgada-no-bloquea', async ({ abrir }) => {
  const page = await abrir('index.html');
  await page.click('#boton-jugar');
  await page.waitForSelector('#pantalla-seleccion:not([hidden])');
  await page.evaluate(() => {
    const original = Juego.personajes.cargarPersonaje;
    window.__soltarValeria = null;
    Juego.personajes.cargarPersonaje = (id) => (id === 'valeria'
      ? new Promise((ok) => { window.__soltarValeria = () => original('valeria').then(ok); })
      : original(id));
  });
  await page.click('#tarjetas [data-personaje="valeria"]');
  await page.click('#tarjetas [data-personaje="camila"]');
  await page.waitForSelector('#pantalla-juego:not([hidden]) #escenario svg[data-personaje="camila"]', { timeout: 3000 });
  // la carga vieja termina después: no debe sacar a la persona de Camila
  await page.evaluate(() => window.__soltarValeria());
  await new Promise((r) => setTimeout(r, 400));
  assert.equal(await page.$$eval('#escenario svg[data-personaje="camila"]', (els) => els.length), 1, 'sigue con Camila');
  // y una tarjeta con candado durante una carga lenta: la ventana se queda en la pantalla de escoger
  await page.click('#boton-cambiar');
  await page.evaluate(() => {
    const original = Juego.personajes.cargarPersonaje;
    Juego.personajes.cargarPersonaje = (id) => (id === 'daniela' ? new Promise((ok) => setTimeout(() => original('daniela').then(ok), 300)) : original(id));
  });
  await page.click('#tarjetas [data-personaje="daniela"]');
  await page.click('#tarjetas [data-personaje="mateo"]');
  await new Promise((r) => setTimeout(r, 600));
  assert.equal(await visible(page, '#pantalla-seleccion'), true, 'no entra con Daniela por detrás de la ventana');
  assert.equal(await page.$eval('#dialogo-desbloqueo', (el) => el.hidden), false);
});

// Con el anuncio con premio ya pedido no se puede cerrar la ventana (ni con Escape): el anuncio que se ve entero da el premio.
escenario('cancelar-desactivado-con-anuncio-pendiente', async ({ abrir }) => {
  const page = await abrir('index.html', { busqueda: SIMULADOS });
  await page.click('#boton-jugar');
  await cerrarAnuncio(page);
  await aCamila(page);
  await irARopa(page);
  await page.click('[data-pieza="novia"]');
  await page.click('#boton-desbloquear');
  await page.waitForSelector('#anuncio-simulado');
  assert.equal(await page.$eval('#boton-cancelar-desbloqueo', (el) => el.disabled), true, '"Ahora no" queda desactivado');
  await page.evaluate(() => document.getElementById('dialogo-desbloqueo').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  assert.equal(await page.$eval('#dialogo-desbloqueo', (el) => el.hidden), false, 'Escape no la cierra');
  await page.waitForFunction(() => !document.getElementById('anuncio-simulado'), { timeout: 6000 });
  await page.waitForFunction(() => document.getElementById('dialogo-desbloqueo').hidden);
  assert.doesNotMatch(await etiqueta(page, 'novia'), /bloqueada/, 'el anuncio visto da el premio');
  assert.equal(await page.$eval('#boton-cancelar-desbloqueo', (el) => el.disabled), false);
});

// ───────────────────────────── ejecución ─────────────────────────────

const filtro = process.argv[2];
const elegidos = escenarios.filter((e) => !filtro || e.nombre.includes(filtro));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
let fallos = 0;

for (const { nombre, fn } of elegidos) {
  const contexto = await browser.createBrowserContext();
  const errores = [];

  // abrir('index.html', { ancho, alto, busqueda: '?anuncios-simulados', antes: async (page) => {} })
  const abrir = async (archivo, { ancho = 390, alto = 844, busqueda = '', antes } = {}) => {
    const page = await contexto.newPage();
    await page.setViewport({ width: ancho, height: alto, deviceScaleFactor: 1 });
    await page.setRequestInterception(true);
    page.on('request', (req) => (HOSTS_BLOQUEADOS.test(req.url()) ? req.abort() : req.continue()));
    page.on('pageerror', (e) => errores.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error' && !HOSTS_BLOQUEADOS.test(m.location().url || '')) errores.push(`console.error: ${m.text()}`);
    });
    if (antes) await antes(page);
    await page.goto(pathToFileURL(path.join(RAIZ, archivo)).href + busqueda, { waitUntil: 'load' });
    return page;
  };

  try {
    await fn({ abrir, errores, contexto });
    if (errores.length) throw new Error(`Errores en la página:\n   ${errores.join('\n   ')}`);
    console.log(`✓ ${nombre}`);
  } catch (e) {
    fallos++;
    console.log(`✗ ${nombre}\n   ${e.message}`);
  } finally {
    await contexto.close();
  }
}

await browser.close();
if (!elegidos.length) {
  console.log(`Ningún escenario coincide con "${filtro}".`);
  process.exit(1);
}
console.log(fallos ? `\n${fallos} escenario(s) fallaron.` : `\n${elegidos.length} escenario(s) en verde.`);
process.exit(fallos ? 1 : 0);
