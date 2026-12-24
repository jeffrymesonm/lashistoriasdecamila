// navegador.mjs — robots que juegan los tres juegos en Chrome.  node juegos/tests/navegador.mjs [fideo|pisotones|escondite|pantallas]
// Cada grupo abre su propio Chrome y corren a la vez.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { abrirChrome, JUEGOS } from '../herramientas/chrome.mjs';
import { abrirJuego } from '../herramientas/ver.mjs';
const ROBOTS = fs.readFileSync(path.join(JUEGOS, 'tests/robots.js'), 'utf8');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const visible = (page, id) => page.waitForFunction((i) => { const e = document.getElementById(i); return e && !e.hidden && e.getClientRects().length > 0; }, { timeout: 6000 }, id);
const guardado = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('juegos-camila:v1') || '{}'));
const clic = (page, sel) => page.evaluate((s) => document.querySelector(s).click(), sel);

const GRUPOS = {
  async fideo(b, ok) {
    const { page, errores } = await abrirJuego(b, 'fideo');
    await page.evaluate(ROBOTS);
    await page.tap('#boton-jugar');
    ok('el botón empieza la partida', (await page.evaluate(() => __juego.modo)) === 'juego');
    const x0 = await page.evaluate(() => __juego.E.f.x);
    await page.keyboard.down('ArrowRight'); await espera(250); await page.keyboard.up('ArrowRight');
    ok('las flechas mueven a Fideo', (await page.evaluate(() => __juego.E.f.x)) > x0 + 40);
    await page.keyboard.press('p'); await visible(page, 'p-pausa');
    const t = await page.evaluate(() => __juego.E.t); await espera(250);
    ok('la pausa detiene el juego', (await page.evaluate(() => __juego.E.t)) === t);
    await page.tap('#boton-seguir'); await espera(150);
    ok('seguir continúa', (await page.evaluate(() => __juego.E.t)) > t);
    const q = await page.evaluate(() => Robots.fideo({ estilo: 'quieto' }));
    ok(`quieto pierde (${q.tiempo} s)`, q.termino && q.tiempo < 60);
    await visible(page, 'p-fin'); await page.tap('#boton-revivir'); await espera(150);
    ok('revivir da 2 corazones', await page.evaluate(() => __juego.modo === 'juego' && __juego.E.vidas === 2));
    const r = []; for (let i = 0; i < 5; i++) r.push(await page.evaluate(() => Robots.fideo({ estilo: 'esquiva', tope: 80 })));
    const media = Math.round(r.reduce((a, x) => a + x.puntos, 0) / r.length);
    ok(`esquivando se llega lejos (media ${media} puntos, ${r.map((x) => `${x.tiempo}s`).join(' ')})`, media > 500 && r.some((x) => x.tiempo > 52));
    await espera(900);
    ok('guarda el récord', (await guardado(page)).fideo.mejor >= Math.max(...r.filter((x) => x.termino).map((x) => x.puntos), 0));
    return errores;
  },
  async pisotones(b, ok) {
    const { page, errores } = await abrirJuego(b, 'pisotones');
    await page.evaluate(ROBOTS);
    ok('solo la primera canción está abierta', (await page.$$eval('#canciones button', (l) => l.map((x) => x.disabled).join())) === 'false,true,true');
    for (const i of [0, 1, 2]) {
      const r = await page.evaluate((i) => Robots.pisotones(i, 'perfecto'), i);
      ok(`${r.id}: bailando perfecto, cero pisotones (${r.pasos} pasos)`, r.pisotones === 0 && r.perfectos === r.pasos && r.modo === 'fin');
      ok(`${r.id}: 3 estrellas guardadas`, (await guardado(page)).pisotones[r.id].estrellas === 3);
    }
    const h = await page.evaluate(() => Robots.pisotones(0, 'humano'));
    ok(`con dedo humano (±70 ms) se termina (${h.pisotones} pisotones, ${h.perfectos} perfectos)`, h.pisotones < 10);
    const m = await page.evaluate(() => Robots.pisotones(0, 'nada'));
    ok(`sin bailar se pierde a los ${m.hora} s`, m.pisotones === 10 && m.modo === 'fin' && m.hora < 40);
    await visible(page, 'p-fin'); await page.tap('#boton-revivir'); await espera(200);
    ok('ponerle hielo sigue la canción con 5', await page.evaluate(() => __juego.modo === 'juego' && __juego.E.pisotones === 5));
    // en vivo, con el teclado y el reloj del audio
    await page.evaluate(() => __juego.empezar(__juego.L.CANCIONES[0]));
    await page.evaluate(() => { window.vivo = setInterval(() => { const E = __juego.E; if (!E || __juego.modo !== 'juego') return; const p = E.pasos.find((x) => !x.hecho); if (p && p.t - E.hora < 0.012) window.dispatchEvent(new KeyboardEvent('keydown', { key: p.lado === 'der' ? 'ArrowRight' : 'ArrowLeft' })); }, 4); });
    await espera(9000);
    const v = await page.evaluate(() => { clearInterval(window.vivo); const E = __juego.E; return { n: E.pisotones, bien: E.perfectos + E.bienes, van: E.pasos.filter((p) => p.t < E.hora - 0.05).length, hora: E.hora }; });
    ok(`en vivo con teclado y audio: ${v.bien} de ${v.van} pasos, ${v.n} pisotones a los ${v.hora.toFixed(1)} s`, v.van >= 3 && Math.abs(v.bien - v.van) <= 1 && v.n === 0 && v.hora > 7);
    await page.keyboard.press('Escape'); await visible(page, 'p-pausa');
    const hora = await page.evaluate(() => __juego.E.hora); await espera(400);
    await page.tap('#boton-seguir'); await espera(200);
    ok('al volver de la pausa la canción sigue donde iba', Math.abs((await page.evaluate(() => __juego.E.hora)) - hora) < 0.45);
    return errores;
  },
  async escondite(b, ok) {
    const { page, errores } = await abrirJuego(b, 'escondite');
    await page.evaluate(ROBOTS);
    ok('solo el primer nivel está abierto', (await page.$$eval('#niveles button', (l) => l.map((x) => x.disabled).join())) === 'false,true,true,true,true');
    for (const i of [0, 1, 2, 3, 4]) {
      const r = []; for (const e of [0, 1.5, 3, 5, 7]) r.push(await page.evaluate((i, e) => Robots.escondite(i, { espera: e }), i, e));
      const g = r.filter((x) => x.gano).length;
      ok(`${r[0].nivel}: se puede ganar (${g}/5; ${r.map((x) => `${x.tiempo}s`).join(' ')})`, g >= 4);
      const d = await guardado(page); ok(`${r[0].nivel}: guarda estrellas`, d.escondite[r[0].nivel].estrellas >= 1);
    }
    const loco = []; for (const i of [0, 1, 2, 3]) for (const e of [0, 2, 4, 6]) loco.push(await page.evaluate((i, e) => Robots.escondite(i, { estilo: 'directo', espera: e }), i, e));
    const p = loco.filter((x) => !x.gano).length; ok(`sin mirar a Valeria se pierde seguido (${p} de 16)`, p >= 4);
    const q = await page.evaluate(() => Robots.escondite(0, { estilo: 'quieto', tope: 120 })); ok(`quieta en la entrada, Valeria la encuentra (${q.tiempo} s)`, !q.gano && q.modo === 'fin');
    await visible(page, 'p-fin'); await page.tap('#boton-revivir'); await espera(150);
    ok('Fideo te salva y Valeria queda distraída', await page.evaluate(() => __juego.modo === 'juego' && __juego.E.barra <= 25 && __juego.E.v.estado === 'distraida'));
    // con el dedo de verdad
    await page.evaluate(() => { __juego.empezar(__juego.L.NIVELES[0]); }); await espera(300);
    await page.evaluate(() => { __juego.E.intro = 0; });
    const c0 = await page.evaluate(() => __juego.E.cam.y);
    const dedo = await page.touchscreen.touchStart(200, 640); await page.touchscreen.touchMove(200, 580); await espera(400);
    const c1 = await page.evaluate(() => __juego.E.cam.y); await page.touchscreen.touchEnd(); await espera(80);
    const c2 = await page.evaluate(() => __juego.E.cam.y); await espera(200);
    ok(`arrastrar el dedo camina (${Math.round(c0 - c1)}) y soltar detiene`, c0 - c1 > 40 && Math.abs((await page.evaluate(() => __juego.E.cam.y)) - c2) < 1);
    await page.tap('#boton-fideo'); await espera(80);
    ok('el botón de Fideo distrae', await page.evaluate(() => __juego.E.fideos === 1 && __juego.E.v.estado === 'distraida'));
    return errores;
  },
  async pantallas(b, ok) {
    const errores = [];
    for (const juego of ['fideo', 'pisotones', 'escondite']) {
      for (const [ancho, alto, movil] of [[320, 568, true], [360, 640, true], [412, 915, true], [768, 1024, true], [1366, 768, false], [1920, 1080, false]]) {
        const j = await abrirJuego(b, juego, { ancho, alto, movil, escala: 1 });
        const mal = await j.page.evaluate(() => {
          const m = [], marco = document.getElementById('marco').getBoundingClientRect();
          if (document.documentElement.scrollWidth > innerWidth) m.push('se sale a lo ancho');
          for (const id of ['p-inicio', 'p-fin', 'p-pausa']) {
            Juegos.mostrar(id);
            const p = document.getElementById(id), t = p.querySelector('.tarjeta').getBoundingClientRect();
            if (t.left < marco.left - 1 || t.right > marco.right + 1) m.push(`${id}: tarjeta fuera del marco`);
            p.scrollTop = 0; const primero = p.firstElementChild.getBoundingClientRect(); if (primero.top < marco.top - 1) m.push(`${id}: no se alcanza lo de arriba`);
            p.scrollTop = 1e5; const ultimo = p.lastElementChild.getBoundingClientRect(); if (ultimo.bottom > marco.bottom + 1) m.push(`${id}: no se alcanza lo de abajo`);
            for (const x of p.querySelectorAll('button, a')) { if (x.hidden || !x.getClientRects().length) continue; const r = x.getBoundingClientRect(); if (r.left < t.left - 1 || r.right > t.right + 1) m.push(`${id}: «${x.textContent.trim()}» se sale`); if (r.height < 24) m.push(`${id}: «${x.textContent.trim()}» muy chico`); if (!(x.textContent.trim() || x.getAttribute('aria-label'))) m.push('botón sin nombre'); }
          }
          return m;
        });
        ok(`${juego} en ${ancho}×${alto}${mal.length ? `: ${mal.join('; ')}` : ''}`, !mal.length);
        errores.push(...j.errores); await j.page.close();
      }
    }
    // anuncios de prueba: el premio llega después del anuncio
    const a = await abrirJuego(b, 'fideo', { consulta: '?anuncios-simulados' });
    await a.page.evaluate(ROBOTS); await clic(a.page, '#boton-jugar'); await a.page.evaluate(() => Robots.fideo({ estilo: 'quieto', seguir: true }));
    await visible(a.page, 'p-fin');
    ok('con anuncios, el botón lo avisa', /anuncio/i.test(await a.page.$eval('#boton-revivir', (e) => e.textContent)));
    await clic(a.page, '#boton-revivir'); await a.page.waitForSelector('.capa-anuncio', { timeout: 4000 });
    ok('durante el anuncio el juego espera', (await a.page.evaluate(() => __juego.modo)) === 'fin');
    await a.page.waitForFunction("__juego.modo === 'juego'", { timeout: 6000 }); ok('al terminar el anuncio, sigue la partida', true);
    // al perder o avanzar, un anuncio antes de la siguiente partida, por el botón que sea
    const anuncio = async (pg) => { const visto = await pg.waitForSelector('.capa-anuncio', { timeout: 900 }).then(() => true, () => false); if (visto) await pg.waitForFunction("!document.querySelector('.capa-anuncio') && __juego.modo === 'juego'", { timeout: 6000 }); return visto; };
    const perder = async () => { await a.page.evaluate(() => Robots.fideo({ estilo: 'quieto', seguir: true })); await visible(a.page, 'p-fin'); };
    await perder(); await clic(a.page, '#boton-otra'); ok('Fideo: perder y «Otra vez» muestra un anuncio', await anuncio(a.page));
    await perder(); await clic(a.page, '#boton-menu'); await clic(a.page, '#boton-jugar'); ok('Fideo: perder, salir al menú y jugar también', await anuncio(a.page));
    await clic(a.page, '#boton-pausa'); await clic(a.page, '#boton-salir'); await clic(a.page, '#boton-jugar'); ok('Fideo: salir sin haber perdido no muestra anuncio', !(await anuncio(a.page)));
    errores.push(...a.errores); await a.page.close();
    for (const [juego, avanzar] of [['escondite', () => Robots.escondite(0)], ['pisotones', () => Robots.pisotones(0, 'perfecto')]]) {
      const j = await abrirJuego(b, juego, { consulta: '?anuncios-simulados' }); await j.page.evaluate(ROBOTS);
      await j.page.evaluate(avanzar); await visible(j.page, 'p-fin'); await clic(j.page, '#boton-siguiente');
      ok(`${juego}: pasar al siguiente muestra un anuncio`, await anuncio(j.page));
      ok(`${juego}: después del anuncio empieza el segundo`, await j.page.evaluate(() => { const l = __juego.L.NIVELES || __juego.L.CANCIONES; return (__juego.E.n || __juego.E.c) === l[1]; }));
      errores.push(...j.errores); await j.page.close();
    }
    // un navegador que no deja guardar
    const n = await b.newPage(); n.on('pageerror', (e) => errores.push(e.message));
    await n.evaluateOnNewDocument(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloqueado'); } }); });
    await n.goto(pathToFileURL(path.join(JUEGOS, 'pisotones/index.html')).href, { waitUntil: 'domcontentloaded' });
    await n.waitForFunction('window.__listo === true', { timeout: 15000 }); ok('abre aunque el navegador no deje guardar', true); await n.close();
    // la página de juegos
    const h = await b.newPage(); h.on('pageerror', (e) => errores.push(e.message));
    for (const w of [320, 390, 768, 1280]) { await h.setViewport({ width: w, height: 800 }); await h.goto(pathToFileURL(path.join(JUEGOS, 'index.html')).href, { waitUntil: 'domcontentloaded' }); ok(`página de juegos a ${w}`, await h.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelectorAll('.juegos a').length === 4)); }
    return errores;
  },
};

const pedidos = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GRUPOS);
const salidas = await Promise.all(pedidos.map(async (g) => {
  const lineas = [], ini = Date.now(); let mal = 0;
  const ok = (texto, bien) => { if (!bien) mal++; lineas.push(`${bien ? '  ✓' : '  ✗'} ${texto}`); };
  const b = await abrirChrome();
  try { const errores = await GRUPOS[g](b, ok); ok(`sin errores en la página${errores.length ? `: ${[...new Set(errores)].join(' | ')}` : ''}`, !errores.length); } catch (e) { ok(`se rompió: ${e.message}`, false); } finally { await b.close(); }
  console.log(`${g} (${((Date.now() - ini) / 1000).toFixed(0)} s)\n${lineas.join('\n')}`);
  return { bien: lineas.length - mal, mal };
}));
const bien = salidas.reduce((a, s) => a + s.bien, 0), mal = salidas.reduce((a, s) => a + s.mal, 0);
console.log(`\n${bien} bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
