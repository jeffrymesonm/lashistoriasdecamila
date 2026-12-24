// Pruebas de la etiqueta de AdSense. Uso (desde la carpeta del proyecto): node --test portada/anuncios.test.mjs
// Que sitio/ la lleve donde va lo revisa armar-sitio.mjs al final (y historia.test.mjs lo corre).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CLIENTE, ETIQUETA, LINEA_ADS_TXT, llevaAnuncios, ponerAnuncios } from "./anuncios.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const leer = (rel) => fs.readFileSync(path.join(raiz, rel), "utf8");

test("el código es el de la cuenta de AdSense de las tres páginas", () => {
  assert.equal(CLIENTE, "ca-pub-2685050044287241");
  assert.ok(ETIQUETA.includes('<meta name="google-adsense-account" content="ca-pub-2685050044287241">'));
  assert.ok(ETIQUETA.includes('<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2685050044287241" crossorigin="anonymous"></script>'));
});

test("ads.txt tiene la línea que da AdSense", () => {
  assert.equal(LINEA_ADS_TXT, "google.com, pub-2685050044287241, DIRECT, f08c47fec0942fa0");
  assert.equal(leer("ads.txt").trim(), LINEA_ADS_TXT);
});

test("solo las páginas con texto llevan anuncios", () => {
  for (const rel of ["index.html", "sobre.html", "privacidad.html", "terminos.html", "historia/index.html", "historia/capitulo-7.html"]) assert.ok(llevaAnuncios(rel), rel);
  for (const rel of ["capitulos/leer.html", "juego/index.html", "links/index.html", "404.html", "historia/x/y.html"]) assert.ok(!llevaAnuncios(rel), rel);
});

test("la etiqueta va una vez, justo antes de </head>, y se queja si no puede", () => {
  const html = ponerAnuncios("<html><head><title>T</title></head><body></body></html>", "a.html");
  assert.equal(html, `<html><head><title>T</title>${ETIQUETA}\n</head><body></body></html>`);
  assert.throws(() => ponerAnuncios(html, "a.html"), /ya tiene/);
  assert.throws(() => ponerAnuncios("<body></body>", "a.html"), /no encontré <\/head>/);
});
