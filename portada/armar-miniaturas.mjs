// armar-miniaturas.mjs — hace las miniaturas de la página principal a partir de contenido.js.
//   · Videos: un cuadro de cada video (Series tiktok/Camila/<archivo>) → portada/miniaturas/<id>.jpg
//   · Capítulos: la portada de cada capítulo (capitulos/<carpeta>/paginas/pag-01.jpg) → portada/miniaturas/<carpeta>.jpg
// Solo hace las que faltan; con --todas las rehace. Necesita ffmpeg.
// Uso (desde la carpeta del proyecto): node portada/armar-miniaturas.mjs [--todas] [carpeta-de-los-videos]
// Si una miniatura no queda bien, pon `segundo: N` en ese video de contenido.js y córrelo con --todas.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const todas = args.includes("--todas");
const carpetaVideos = args.find((a) => !a.startsWith("--")) || path.resolve(raiz, "../../Series tiktok/Camila");
const salida = path.join(raiz, "portada", "miniaturas");
fs.mkdirSync(salida, { recursive: true });

const caja = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(raiz, "contenido.js"), "utf8"), caja);
const { videos, capitulos } = caja.window.CONTENIDO;

const ffmpeg = (entrada, destino, filtro, extra = []) =>
  execFileSync("ffmpeg", ["-y", "-v", "error", ...extra, "-i", entrada, "-frames:v", "1", "-vf", filtro, "-q:v", "5", destino]);

let hechas = 0;
const faltan = [];
for (const v of videos) {
  const destino = path.join(salida, `${v.id}.jpg`);
  if (!todas && fs.existsSync(destino)) continue;
  const fuente = path.join(carpetaVideos, v.archivo);
  if (!fs.existsSync(fuente)) { faltan.push(v.archivo); continue; }
  ffmpeg(fuente, destino, v.recorte ? `crop=${v.recorte},scale=360:640` : "scale=360:-2", ["-ss", String(v.segundo ?? 0.6)]);
  hechas++;
}
for (const c of capitulos) {
  const destino = path.join(salida, `${c.carpeta}.jpg`);
  if (!todas && fs.existsSync(destino)) continue;
  const fuente = path.join(raiz, "capitulos", c.carpeta, "paginas", "pag-01.jpg");
  if (!fs.existsSync(fuente)) { faltan.push(path.relative(raiz, fuente)); continue; }
  ffmpeg(fuente, destino, "scale=432:-2");
  hechas++;
}
console.log(`${hechas} miniaturas nuevas en portada/miniaturas/`);
if (faltan.length) console.log(`No encontré (esas tarjetas saldrán sin imagen):\n  ${faltan.join("\n  ")}`);
