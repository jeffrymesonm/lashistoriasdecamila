// Pruebas de la historia en texto. Uso (desde la carpeta del proyecto): node --test portada/historia.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { armarHistoria, leerContenido, leerTexto, paginasDeHistoria } from "./armar-historia.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contenido = leerContenido(raiz);
const leer = (rel) => fs.readFileSync(path.join(raiz, rel), "utf8");
const palabras = (html) =>
  [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, " ")).join(" ").split(/\s+/).filter(Boolean).length;

const MUESTRA = `resumen: Un resumen corto.
salen: Camila y el pajarito
pregunta: ¿Pelo o piel?
opciones: Pelo / Piel
gano: Pelo

## El comienzo

Primer párrafo con <b>signos</b> & cosas.

![Camila bosteza en la cama](2)

Segundo párrafo.
`;
const textosDe = (nums) => new Map(nums.map((n) => [n, leerTexto(MUESTRA, `capitulo-${n}.md`)]));

test("leerTexto separa los datos, los subtítulos, los párrafos y las viñetas", () => {
  const t = leerTexto(MUESTRA, "x.md");
  assert.equal(t.resumen, "Un resumen corto.");
  assert.deepEqual(t.opciones, ["Pelo", "Piel"]);
  assert.equal(t.gano, "Pelo");
  assert.deepEqual(t.bloques.map((b) => b.tipo), ["subtitulo", "parrafo", "vineta", "parrafo"]);
  assert.deepEqual(t.bloques[2], { tipo: "vineta", alt: "Camila bosteza en la cama", pagina: 2 });
});

test("leerTexto dice qué dato falta y en qué archivo", () => {
  assert.throws(() => leerTexto(MUESTRA.replace(/^resumen:.*\n/, ""), "capitulo-07.md"), /capitulo-07\.md.*resumen/);
});

test("el texto se escribe como texto, nunca como HTML", () => {
  const { paginas } = paginasDeHistoria(contenido, textosDe([1]));
  const html = paginas.find((p) => p.ruta === "historia/capitulo-1.html").html;
  assert.ok(html.includes("&lt;b&gt;signos&lt;/b&gt; &amp; cosas"));
});

test("una viñeta que el capítulo no tiene detiene el armado", () => {
  const t = new Map([[1, leerTexto(MUESTRA.replace("](2)", "](99)"), "capitulo-01.md")]]);
  assert.throws(() => paginasDeHistoria(contenido, t), /capítulo 1.*99/);
});

test("un texto de un capítulo sin publicar no sale en ninguna página", () => {
  const { paginas } = paginasDeHistoria(contenido, textosDe([1, 999]));
  assert.ok(!paginas.some((p) => p.ruta.includes("999") || p.html.includes("999")));
});

test("un capítulo publicado sin texto se avisa y no deja enlaces rotos", () => {
  const { paginas, sinTexto } = paginasDeHistoria(contenido, textosDe([1, 3]));
  assert.ok(sinTexto.includes(2));
  assert.deepEqual(paginas.map((p) => p.ruta), ["historia/index.html", "historia/capitulo-1.html", "historia/capitulo-3.html"]);
  for (const p of paginas) assert.ok(!p.html.includes("capitulo-2.html"), p.ruta);
});

test("la votación dice las opciones y el resultado, también cuando hubo empate", () => {
  const votacion = (md) => paginasDeHistoria(contenido, new Map([[1, leerTexto(md, "capitulo-01.md")]])).paginas[1].html;
  assert.ok(votacion(MUESTRA).includes("entre «Pelo» y «Piel». Resultado: <b>Pelo</b>."));
  assert.ok(votacion(MUESTRA.replace("gano: Pelo", "gano: Empate, las dos cosas")).includes("Resultado: <b>Empate, las dos cosas</b>."));
});

test("el botón «Ver el video» abre los verticales como short y los horizontales como video normal", () => {
  const con = (video) => paginasDeHistoria({ ...contenido, videos: [{ id: "x", dia: 0, tipo: "episodio", youtube: "https://youtu.be/abcdefghijk", ...video }] }, textosDe([1])).paginas[1].html;
  assert.ok(con({}).includes('href="https://www.youtube.com/shorts/abcdefghijk"'));
  assert.ok(con({ horizontal: true }).includes('href="https://www.youtube.com/watch?v=abcdefghijk"'));
});

test("una votación por comentarios no inventa opciones", () => {
  const md = MUESTRA.replace("opciones: Pelo / Piel", "opciones: comentarios");
  const html = paginasDeHistoria(contenido, new Map([[1, leerTexto(md, "capitulo-01.md")]])).paginas[1].html;
  assert.ok(html.includes("el público respondió en los comentarios de Instagram y ganó el que tuvo más me gusta. Resultado: <b>Pelo</b>."));
  assert.ok(!html.includes("«comentarios»"));
});

test("en la portada, los capítulos van antes que el resumen", () => {
  const html = leer("index.html");
  assert.ok(html.indexOf('id="listaCaps"') < html.indexOf('class="hasta-ahora"'));
});

test("el último capítulo no cuenta el resultado de la votación", () => {
  const t = new Map([[1, leerTexto(MUESTRA.replace("gano: Pelo\n", ""), "capitulo-01.md")]]);
  const html = paginasDeHistoria(contenido, t).paginas[1].html;
  assert.ok(html.includes("El resultado se cuenta en el capítulo 2."));
});

test("un especial no lleva día ni, si no tuvo, votación; un capítulo normal sí la necesita", () => {
  const sinVoto = MUESTRA.replace(/^(pregunta|opciones|gano):.*\n/gm, "");
  const conEspecial = { ...contenido, capitulos: [contenido.capitulos[0], { num: 2, especial: "Especial de Navidad: 24 de diciembre", titulo: "Fideos con salsa", carpeta: "camila-cap32", paginas: 5 }] };
  const t = new Map([[1, leerTexto(MUESTRA, "capitulo-01.md")], [2, leerTexto(sinVoto, "capitulo-02.md")]]);
  const { paginas } = paginasDeHistoria(conEspecial, t);
  const html = paginas.find((p) => p.ruta === "historia/capitulo-2.html").html;
  assert.ok(html.includes('<p class="fecha">Especial de Navidad: 24 de diciembre.</p>'));
  assert.ok(!html.includes("La votación") && !html.includes("undefined"));
  assert.ok(paginas[0].html.includes("2 capítulos, desde el día 0 hasta el día 0 y los especiales."));
  assert.throws(() => paginasDeHistoria(contenido, new Map([[1, leerTexto(sinVoto, "capitulo-01.md")]])), /capítulo 1.*votación/);
  assert.throws(() => leerTexto(MUESTRA.replace(/^opciones:.*\n/m, ""), "capitulo-07.md"), /capitulo-07\.md.*opciones/);
});

test("un capítulo marcado con sinVotacion lleva su día y ninguna votación", () => {
  const sinVoto = leerTexto(MUESTRA.replace(/^(pregunta|opciones|gano):.*\n/gm, ""), "capitulo-01.md");
  const marcado = { ...contenido, capitulos: [{ ...contenido.capitulos[0], sinVotacion: true }] };
  const html = paginasDeHistoria(marcado, new Map([[1, sinVoto]])).paginas[1].html;
  assert.ok(html.includes("Día 0 de la cuenta regresiva."));
  assert.ok(!html.includes("La votación") && !html.includes("undefined"));
});

test("una votación sin resultado todavía no promete que lo cuenta otro capítulo", () => {
  const t = new Map([[1, leerTexto(MUESTRA.replace("gano: Pelo", "gano: pendiente"), "capitulo-01.md")]]);
  const html = paginasDeHistoria(contenido, t).paginas[1].html;
  assert.ok(html.includes("Todavía no hay resultado."));
  assert.ok(!html.includes("pendiente") && !html.includes("se cuenta en el capítulo"));
});

const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "historia-"));
test.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
const hecho = armarHistoria(raiz, carpeta);
const pagina = (rel) => fs.readFileSync(path.join(carpeta, rel), "utf8");

test("todos los capítulos publicados tienen su texto", () => {
  assert.deepEqual(hecho.sinTexto, []);
  assert.equal(hecho.rutas.length, contenido.capitulos.length + 1);
});

for (const c of contenido.capitulos) {
  test(`capítulo ${c.num}: página con título, texto suficiente, viñetas descritas y navegación`, () => {
    const html = pagina(`historia/capitulo-${c.num}.html`);
    assert.ok(html.includes(`<title>Capítulo ${c.num}: ${c.titulo} · Las historias de Camila</title>\n`), "título");
    assert.equal((html.match(/<h1/g) || []).length, 1, "un solo h1");
    assert.ok(palabras(html) >= 350, `solo ${palabras(html)} palabras`);
    const desc = html.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(desc.length >= 70 && desc.length <= 200, `descripción de ${desc.length} letras`);
    for (const [img] of html.matchAll(/<img[^>]*>/g)) assert.match(img, /alt="[^"]{15,}"/, img);
    assert.ok((html.match(/<img/g) || []).length >= 3, "portada y dos viñetas");
    assert.ok(html.includes(`../capitulos/leer.html#${c.carpeta}/1"`), "enlace al lector");
    assert.equal(html.includes(`href="capitulo-${c.num - 1}.html"`), c.num > 1, "anterior");
    assert.equal(html.includes(`href="capitulo-${c.num + 1}.html"`), c.num < contenido.capitulos.length, "siguiente");
    for (const f of ["../sobre.html", "../sobre.html#contacto", "../privacidad.html", "../terminos.html"]) assert.ok(html.includes(`href="${f}"`), f);
  });
}

test("cada descripción es distinta", () => {
  const d = contenido.capitulos.map((c) => pagina(`historia/capitulo-${c.num}.html`).match(/name="description" content="([^"]+)"/)[1]);
  assert.equal(new Set(d).size, d.length);
});

test("el índice enlaza todos los capítulos con su resumen, sin JavaScript", () => {
  const html = pagina("historia/index.html");
  assert.ok(!html.includes("<script"));
  for (const c of contenido.capitulos) assert.ok(html.includes(`href="capitulo-${c.num}.html"`), `capítulo ${c.num}`);
  assert.ok(palabras(html) >= 400, `solo ${palabras(html)} palabras`);
});

test("se llega a la historia desde la portada, las páginas de texto y el lector", () => {
  for (const f of ["index.html", "sobre.html", "privacidad.html", "terminos.html"]) assert.ok(leer(f).includes('href="historia/index.html"'), f);
  assert.ok(leer("capitulos/leer.html").includes('href="../historia/index.html"'));
});

test("la portada cuenta la historia aunque no haya JavaScript", () => {
  const seccion = leer("index.html").match(/<section class="panel" id="historieta"[\s\S]*?<\/section>/)[0];
  assert.ok(palabras(seccion) >= 150, `solo ${palabras(seccion)} palabras`);
});

test("el lector es la plantilla con sus datos y enlaza el texto de cada capítulo publicado", () => {
  const lector = leer("capitulos/leer.html");
  const datos = lector.match(/const CAPS = (\[.*?\]);\n/s)[1];
  const plantilla = leer("capitulos/herramientas/lector-plantilla.html");
  assert.equal(lector, plantilla.replace("__DATOS__", () => datos));
  const caps = JSON.parse(datos);
  assert.deepEqual(caps.map((c) => c.dir), contenido.capitulos.map((c) => c.carpeta));
  assert.deepEqual(caps.map((c) => c.texto), contenido.capitulos.map((c) => `../historia/capitulo-${c.num}.html`));
});

test("armar-sitio publica la historia, la pone en el sitemap y no deja pasar capítulos sin publicar", () => {
  execFileSync(process.execPath, [path.join(raiz, "portada/armar-sitio.mjs"), "https://lashistoriasdecamila.com"], { stdio: "pipe" });
  const mapa = leer("sitio/sitemap.xml");
  assert.ok(mapa.includes("<loc>https://lashistoriasdecamila.com/historia/</loc>"));
  for (const c of contenido.capitulos) {
    const url = `https://lashistoriasdecamila.com/historia/capitulo-${c.num}.html`;
    assert.ok(mapa.includes(`<loc>${url}</loc>`), url);
    const html = leer(`sitio/historia/capitulo-${c.num}.html`);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), url);
    assert.match(html, /<meta property="og:image" content="https:\/\/lashistoriasdecamila\.com\/[^"]+\.jpg">/);
  }
  const publicadas = new Set(contenido.capitulos.map((c) => c.carpeta));
  assert.deepEqual(fs.readdirSync(path.join(raiz, "sitio/capitulos")).filter((d) => d.startsWith("camila-cap") && !publicadas.has(d)), []);
  assert.ok(!fs.existsSync(path.join(raiz, "sitio/portada/textos")), "los textos originales no se suben");
});
