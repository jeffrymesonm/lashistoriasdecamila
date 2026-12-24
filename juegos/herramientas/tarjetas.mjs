// tarjetas.mjs — la imagen de cada juego (1200×630) para la página de juegos y para compartir.  node herramientas/tarjetas.mjs
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { abrirChrome, JUEGOS } from './chrome.mjs';
import { abrirJuego } from './ver.mjs';
const b = await abrirChrome();
const { page, errores } = await abrirJuego(b, 'escondite', { ancho: 1200, alto: 630, escala: 1, movil: false });
await page.addScriptTag({ url: pathToFileURL(path.join(JUEGOS, 'comun/munecos/mateo-botas.js')).href });
for (const id of ['fideo', 'pisotones', 'escondite']) {
  await page.evaluate(async (id) => {
    document.getElementById('t')?.remove(); // encima del juego: si se borrara la página, el juego (que sigue corriendo) daría errores
    document.body.insertAdjacentHTML('beforeend', '<canvas id="t" width="1200" height="630" style="position:fixed;left:0;top:0;z-index:99"></canvas>');
    const x = document.getElementById('t').getContext('2d'), M = Motor;
    const m = Object.fromEntries(await Promise.all(['camila-dulce', 'camila-uniforme', 'mateo-botas', 'valeria', 'fideo'].map(async (n) => [n, await M.Muneco.crear(n, 1)])));
    const o = await M.crearObjetos(Objetos.OBJETOS, 2), mu = await M.crearObjetos(Muebles, 3);
    const fondo = async (n, ancla) => { const f = await M.cargarImagen(`../comun/img/${n}.webp`), h = (1200 / f.width) * f.height; x.drawImage(f, 0, (630 - h) * ancla, 1200, h); };
    if (id === 'fideo') {
      await fondo('parque', 0.62);
      m.valeria.dibujar(x, 1000, 1010, 0.86, { cara: 'risa', brazoR: [120, 10], brazoL: [-20, -20] });
      M.ponerObjeto(x, o.gota, 720, 150, 1.5, 0.5); M.ponerObjeto(x, o.gota, 640, 470, 1.2, 2);
      for (const [a, c, s, g] of [[560, 300, 1.5, -0.1], [700, 330, 1.3, 0.1]]) M.ponerObjeto(x, o.lentes, a, c, s, g);
      M.ponerObjeto(x, o.anillo, 90, 520, 1.5, -0.2); M.ponerObjeto(x, o.ramo, 470, 110, 1.2, 0.2);
      m.fideo.dibujar(x, 280, 320, 1.75, { alas: 24, extras: ['optica'], giro: -6 });
    } else if (id === 'pisotones') {
      await fondo('academia', 0.6);
      m['camila-uniforme'].dibujar(x, 440, 700, 0.62, { cara: 'susto', giro: 5, brazoL: [-50, -16], brazoR: [40, 40] });
      m['mateo-botas'].dibujar(x, 720, 690, 0.62, { cara: 'dolor', giro: 4, brazoR: [44, 14], brazoL: [-150, 0] });
      for (const [a, c, col, sx] of [[140, 170, '#FF8FAB', 1], [140, 450, '#FF8FAB', 1], [1060, 310, '#63E6BE', -1]]) { x.beginPath(); x.arc(a, c, 92, 0, M.TAU); x.fillStyle = col; x.fill(); x.lineWidth = 11; x.strokeStyle = M.TINTA; x.stroke(); M.ponerObjeto(x, o.huella, a, c, 0.92, 0, sx); }
      M.rotulo(x, '¡CLONK!', 950, 540, 104, '#FF4B6E', { giro: -0.08 }); M.ponerObjeto(x, o.nota, 960, 110, 1.6, 0.2); M.ponerObjeto(x, o.nota, 300, 90, 1.3, -0.2);
    } else {
      x.fillStyle = '#FFD6E8'; x.fillRect(0, 0, 1200, 630); x.fillStyle = '#FFC2DC'; for (let i = 0; i < 10; i++) x.fillRect(i * 130, 0, 65, 630);
      x.fillStyle = '#D9B48A'; x.fillRect(0, 430, 1200, 200); x.fillStyle = M.TINTA; x.fillRect(0, 424, 1200, 8);
      x.beginPath(); x.moveTo(880, 585); x.lineTo(330, 440); x.lineTo(330, 700); x.closePath(); x.fillStyle = 'rgba(255,212,40,.85)'; x.fill();
      m['camila-dulce'].dibujar(x, 262, 596, 0.5, { cara: 'susto' }); M.ponerObjeto(x, mu.perchero, 262, 606, 2.45);
      m.valeria.dibujar(x, 900, 606, 0.56, { cara: 'sospecha', sx: -1, brazoL: [-60, -96] });
      m.fideo.dibujar(x, 600, 150, 0.8, { alas: 26 });
      M.rotulo(x, '¿Te conozco…?', 640, 330, 74, '#fff', { giro: -0.05 });
    }
  }, id);
  await page.screenshot({ path: path.join(JUEGOS, `comun/img/tarjeta-${id}.jpg`), type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 1200, height: 630 } });
}
if (errores.length) console.log('ERRORES:', errores);
await b.close();
