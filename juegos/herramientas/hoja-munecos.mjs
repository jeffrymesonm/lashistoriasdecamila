// hoja-munecos.mjs — pinta todos los muñecos con sus caras y una pose, para revisarlos a ojo.  node herramientas/hoja-munecos.mjs salida.png
import fs from 'node:fs';
import path from 'node:path';
import { abrirChrome, JUEGOS } from './chrome.mjs';
const salida = process.argv[2];
const b = await abrirChrome();
const p = await b.newPage();
await p.setViewport({ width: 1900, height: 2300 });
p.on('pageerror', (e) => console.error('ERROR', e.message));
await p.setContent('<body style="margin:0;background:#cfe8ff"><canvas id="c" width="1900" height="2300"></canvas></body>');
await p.addScriptTag({ content: fs.readFileSync(path.join(JUEGOS, 'comun/motor.js'), 'utf8') });
for (const f of fs.readdirSync(path.join(JUEGOS, 'comun/munecos'))) await p.addScriptTag({ content: fs.readFileSync(path.join(JUEGOS, 'comun/munecos', f), 'utf8') });
await p.evaluate(async () => {
  const ctx = document.getElementById('c').getContext('2d');
  let y = 260;
  for (const id of Object.keys(Munecos)) {
    const f = id === 'fideo';
    const m = await Motor.Muneco.crear(id, f ? 0.6 : 0.2);
    let x = 110;
    const caras = Object.keys(Munecos[id].caras);
    for (const cara of caras) { m.dibujar(ctx, x, f ? y - 80 : y, f ? 0.6 : 0.2, { cara }); x += 190; }
    if (f) { for (const e of Object.keys(Munecos[id].extras)) { m.dibujar(ctx, x, y - 80, 0.6, { extras: [e], alas: 38 }); x += 190; } }
    else { m.dibujar(ctx, x, y, 0.2, { cara: 'feliz', brazoL: [-150, 0], brazoR: [150, 0], cabeza: 8 }); x += 190; m.dibujar(ctx, x, y, 0.2, { brazoL: [-25, -10], brazoR: [25, 10] }); x += 190; m.dibujar(ctx, x, y, 0.2, { sx: 0.4, giro: 6 }); }
    y += f ? 170 : 236; 
  }
});
await p.screenshot({ path: salida });
await b.close();
