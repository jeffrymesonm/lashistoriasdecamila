// poner-links.mjs — pasa a contenido.js los links pegados en links-instagram.txt.
// Cada línea: "<id> | Día N | tipo | título | <link>". Un link de Instagram va al campo `instagram`;
// uno de YouTube, al campo `youtube` (entonces el video se ve dentro de la página).
// Uso (desde la carpeta del proyecto): node portada/poner-links.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const archivoContenido = path.join(raiz, "contenido.js");
let contenido = fs.readFileSync(archivoContenido, "utf8");
const lineas = fs.readFileSync(path.join(raiz, "links-instagram.txt"), "utf8").split(/\r?\n/);

const limpiarInstagram = (u) => {
  const m = u.match(/^https?:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(reels?|p)\/([\w-]+)/i);
  return m ? `https://www.instagram.com/${m[1].toLowerCase() === "p" ? "p" : "reel"}/${m[2]}/` : "";
};
const idYoutube = (u) => (u.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1] || "";

let puestos = 0;
const problemas = [];
for (const linea of lineas) {
  const partes = linea.split("|").map((s) => s.trim());
  const id = partes[0];
  const link = (linea.match(/https?:\/\/\S+/) || [])[0];
  if (!link || !/^[a-z]{2}\d{2}[a-z]?$/.test(id)) continue;
  let campo, valor;
  if (/youtu/.test(link) && idYoutube(link)) { campo = "youtube"; valor = `https://youtube.com/shorts/${idYoutube(link)}`; }
  else if ((valor = limpiarInstagram(link))) campo = "instagram";
  else { problemas.push(`${id}: no reconozco el link ${link}`); continue; }
  const re = new RegExp(`(\\{ id: "${id}",[^\\n]*?${campo}: )"[^"]*"`);
  if (!re.test(contenido)) { problemas.push(`${id}: no está en contenido.js`); continue; }
  contenido = contenido.replace(re, `$1"${valor}"`);
  puestos++;
}
fs.writeFileSync(archivoContenido, contenido);
console.log(`${puestos} links puestos en contenido.js`);
if (problemas.length) console.log("Revisar:\n  " + problemas.join("\n  "));
