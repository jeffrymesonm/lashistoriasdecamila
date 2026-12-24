// ver.mjs — abre un juego como en un teléfono, corre un guion y saca fotos.  node herramientas/ver.mjs <juego> <guion.mjs> <carpeta>
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { abrirChrome, JUEGOS } from './chrome.mjs';
const [juego, guion, carpeta] = process.argv.slice(2);
export async function abrirJuego(browser, juego, { ancho = 390, alto = 844, escala = 1.5, movil = true, consulta = '' } = {}) {
  const page = await browser.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|fonts\.g/.test(m.text())) errores.push(m.text()); });
  await page.setViewport({ width: ancho, height: alto, deviceScaleFactor: escala, isMobile: movil, hasTouch: movil });
  await page.goto(pathToFileURL(path.join(JUEGOS, juego, 'index.html')).href + consulta, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.__listo === true', { timeout: 20000 });
  return { page, errores };
}
if (guion && /ver\.mjs$/.test(process.argv[1])) {
  const b = await abrirChrome();
  const { page, errores } = await abrirJuego(b, juego);
  const foto = (n) => page.screenshot({ path: path.join(carpeta, `${juego}-${n}.png`) });
  await (await import(pathToFileURL(path.resolve(guion)).href)).default({ page, foto, espera: (ms) => new Promise((r) => setTimeout(r, ms)) });
  if (errores.length) console.log('ERRORES:', errores);
  await b.close();
}
