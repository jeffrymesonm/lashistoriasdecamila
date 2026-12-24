// armar-sitio.mjs — junta en sitio/ SOLO lo que se sube al hosting.
// La carpeta del proyecto pesa varios GB por los archivos de trabajo (capas, cuadros, herramientas, pruebas);
// la página publicada solo necesita una pequeña parte.
//
// Uso (desde la carpeta del proyecto):
//   node portada/armar-sitio.mjs                          → sitio/ listo para revisar
//   node portada/armar-sitio.mjs https://tu-dominio.com   → además sitemap.xml, robots.txt con el sitemap y
//                                                           direcciones completas para las vistas previas de
//                                                           WhatsApp/Facebook (og:image, og:url) y canonical.
// Si existe ads.txt en la carpeta del proyecto (lo da AdSense), también se copia.
// La etiqueta de AdSense la pone aquí en las páginas que dice portada/anuncios.mjs.
// sitio/ se borra y se vuelve a hacer cada vez: no edites nada ahí, edita los originales.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { armarHistoria } from "./armar-historia.mjs";
import { ETIQUETA, LINEA_ADS_TXT, llevaAnuncios, ponerAnuncios } from "./anuncios.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const destino = path.join(raiz, "sitio");

const argDominio = process.argv[2];
let dominio = "";
if (argDominio) {
  const m = argDominio.trim().match(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::\d+)?\/?$/i);
  if (!m) {
    console.error(`"${argDominio}" no parece un dominio. Escríbelo completo, por ejemplo: https://lashistoriasdecamila.com`);
    process.exit(1);
  }
  dominio = argDominio.trim().replace(/\/$/, "");
}

fs.rmSync(destino, { recursive: true, force: true });
let archivos = 0;
let bytes = 0;
const copiar = (rel) => {
  const de = path.join(raiz, rel);
  const a = path.join(destino, rel);
  fs.mkdirSync(path.dirname(a), { recursive: true });
  fs.copyFileSync(de, a);
  archivos++;
  bytes += fs.statSync(de).size;
};
const copiarCarpeta = (rel, saltar = new Set()) => {
  for (const e of fs.readdirSync(path.join(raiz, rel), { withFileTypes: true })) {
    if (saltar.has(e.name) || e.name.startsWith(".")) continue;
    const hijo = path.posix.join(rel, e.name);
    if (e.isDirectory()) copiarCarpeta(hijo, saltar);
    else copiar(hijo);
  }
};

// 1. Página principal, páginas de texto y lo que usan.
for (const f of ["index.html", "contenido.js", "sobre.html", "privacidad.html", "terminos.html", "404.html", "robots.txt", "links/index.html"]) copiar(f);
if (fs.existsSync(path.join(raiz, "ads.txt"))) copiar("ads.txt");
for (const f of ["portada/estilos.css", "portada/portada.js", "portada/estadisticas.js"]) copiar(f);
copiarCarpeta("portada/img");
copiarCarpeta("portada/miniaturas");

// 2. La historieta: el lector y solo las páginas que el lector muestra.
copiar("capitulos/leer.html");
const lector = fs.readFileSync(path.join(raiz, "capitulos/leer.html"), "utf8");
const CAPS = JSON.parse(lector.match(/const CAPS = (\[.*?\]);\n/s)[1]);
for (const c of CAPS) for (const p of c.paginas) copiar(`capitulos/${c.dir}/paginas/${p}`);

// 3. La historia en texto: una página por capítulo y su índice, hechas con portada/textos/.
const historia = armarHistoria(raiz);
for (const rel of historia.rutas) copiar(rel);

// 4. Los juegos, sin pruebas, herramientas ni capturas.
copiarCarpeta("juego", new Set(["node_modules", "tests", "herramientas", "capturas", "package.json", "package-lock.json", "LEEME.md"]));
copiarCarpeta("juegos", new Set(["tests", "herramientas", "LEEME.md"]));

// 5. Con dominio: direcciones completas, sitemap y robots.
const paginas = ["index.html", "capitulos/leer.html", ...historia.rutas, "juego/index.html", "juegos/index.html", "juegos/escondite/index.html", "juegos/fideo/index.html", "juegos/pisotones/index.html", "links/index.html", "sobre.html", "privacidad.html", "terminos.html"];
const urlDe = (rel) => `${dominio}/${rel.replace(/(^|\/)index\.html$/, "$1")}`;
// Las estadísticas (con su aviso) van en todas las páginas: se agregan aquí para que ninguna se quede sin ellas.
for (const rel of paginas) {
  const f = path.join(destino, rel);
  const subir = "../".repeat(rel.split("/").length - 1);
  const s = fs.readFileSync(f, "utf8").replace(/<\/body>(?![\s\S]*<\/body>)/, `<script src="${subir}portada/estadisticas.js"></script>\n</body>`);
  if (!s.includes("portada/estadisticas.js")) throw new Error(`${rel}: no encontré </body> para poner las estadísticas`);
  fs.writeFileSync(f, s);
}
// Los anuncios, solo en las páginas con texto (portada/anuncios.mjs dice cuáles y por qué).
for (const rel of paginas.filter(llevaAnuncios)) {
  const f = path.join(destino, rel);
  fs.writeFileSync(f, ponerAnuncios(fs.readFileSync(f, "utf8"), rel));
}
if (dominio) {
  for (const rel of paginas) {
    const f = path.join(destino, rel);
    const url = urlDe(rel);
    let s = fs.readFileSync(f, "utf8");
    s = s.replace(/(<meta property="og:image" content=")([^"]+)(">)/, (_, a, img, b) => a + new URL(img, url).href + b);
    s = s.replace(/<\/title>\n/, `</title>\n<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n`);
    fs.writeFileSync(f, s);
  }
  const hoy = new Date().toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas
    .map((rel) => `  <url><loc>${urlDe(rel)}</loc><lastmod>${hoy}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(destino, "sitemap.xml"), sitemap);
  fs.appendFileSync(path.join(destino, "robots.txt"), `\nSitemap: ${dominio}/sitemap.xml\n`);
  archivos++;
}

// 6. Revisión: todo lo que enlazan las páginas existe en sitio/.
const faltan = [];
const existe = (rel) => fs.existsSync(path.join(destino, rel));
for (const rel of [...paginas, "404.html"]) {
  const s = fs.readFileSync(path.join(destino, rel), "utf8").replace(/<script[\s\S]*?<\/script>/g, ""); // solo el HTML
  for (const [, ref] of s.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#|\/$|data:)/.test(ref)) continue;
    const limpio = ref.split("#")[0].split("?")[0];
    if (limpio && !existe(path.posix.join(path.posix.dirname(rel), limpio))) faltan.push(`${rel} → ${ref}`);
  }
}
for (const rel of [...paginas, "404.html"]) {
  const s = fs.readFileSync(path.join(destino, rel), "utf8");
  const veces = s.split(ETIQUETA).length - 1;
  if (veces !== (llevaAnuncios(rel) ? 1 : 0) || (!veces && /adsbygoogle|google-adsense-account/.test(s))) faltan.push(`${rel}: la etiqueta de AdSense está ${veces} veces (mira portada/anuncios.mjs)`);
}
if (existe("ads.txt") && fs.readFileSync(path.join(destino, "ads.txt"), "utf8").trim() !== LINEA_ADS_TXT) faltan.push(`ads.txt no dice "${LINEA_ADS_TXT}"`);
const caja = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(raiz, "contenido.js"), "utf8"), caja);
const { videos, capitulos } = caja.window.CONTENIDO;
for (const v of videos) if (!existe(`portada/miniaturas/${v.id}.jpg`)) faltan.push(`miniatura del video ${v.id}`);
for (const c of capitulos) {
  if (!existe(`portada/miniaturas/${c.carpeta}.jpg`)) faltan.push(`miniatura del capítulo ${c.num}`);
  if (!CAPS.some((x) => x.dir === c.carpeta)) faltan.push(`el capítulo ${c.num} no está en capitulos/leer.html`);
}

console.log(`sitio/ listo: ${archivos} archivos, ${(bytes / 1024 / 1024).toFixed(1)} MB.`);
if (!dominio) console.log("Sin dominio: no hay sitemap.xml y las vistas previas al compartir el enlace pueden salir sin foto. Cuando tengas el dominio: node portada/armar-sitio.mjs https://tu-dominio.com");
if (!fs.existsSync(path.join(raiz, "ads.txt"))) console.log("Sin ads.txt: cuando AdSense te dé tu línea, guárdala en ads.txt (en la carpeta del proyecto) y vuelve a correr esto.");
if (historia.sinTexto.length) console.log(`Sin página de texto: capítulos ${historia.sinTexto.join(", ")}. Se escriben en portada/textos/capitulo-NN.md (mira uno de los que ya están).`);
if (faltan.length) {
  console.error(`FALTAN ${faltan.length}:\n  ${faltan.join("\n  ")}`);
  process.exit(1);
}
