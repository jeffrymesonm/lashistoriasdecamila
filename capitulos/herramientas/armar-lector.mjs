// armar-lector.mjs — crea capitulos/leer.html: lector con UNA página a la vez (botones Anterior / Siguiente,
// flechas del teclado, deslizar con el dedo, selector de capítulo e índice con portadas).
// La plantilla está en herramientas/lector-plantilla.html; aquí solo se arma la lista de capítulos y páginas.
// Si el capítulo tiene su texto en portada/textos/, el lector enlaza su página de historia/.
// Uso (desde capitulos/): node herramientas/armar-lector.mjs   → luego abrir leer.html con doble clic.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
// Un capítulo con un archivo SIN_REVISAR en su carpeta todavía no sale en el lector.
const caps = fs.readdirSync(".").filter((d) => /^camila-cap\d+$/.test(d) && fs.existsSync(path.join(d, "paginas")) && !fs.existsSync(path.join(d, "SIN_REVISAR"))).sort();

const titulo = (d) => {
  const h = fs.existsSync(path.join(d, "capitulo.html")) ? fs.readFileSync(path.join(d, "capitulo.html"), "utf8") : "";
  return (h.match(/<title>[^·]*·\s*([^<]+)<\/title>/) || [, d])[1].trim();
};

const datos = [];
for (const d of caps) {
  const paginas = fs.readdirSync(path.join(d, "paginas")).filter((f) => /^pag-\d+\.jpg$/.test(f)).sort();
  if (!paginas.length) continue;
  const t = titulo(d); // p. ej. "Capítulo 9: Prohibido tocar"
  const num = Number(d.match(/\d+$/)[0]);
  const texto = fs.existsSync(`../portada/textos/capitulo-${String(num).padStart(2, "0")}.md`) ? `../historia/capitulo-${num}.html` : undefined;
  datos.push({ id: d, dir: d, titulo: t, corto: t.replace(/^Cap[ií]tulo\s*\d+\s*:\s*/i, ""), texto, paginas });
}

const plantilla = fs.readFileSync(path.join(aqui, "lector-plantilla.html"), "utf8");
fs.writeFileSync("leer.html", plantilla.replace("__DATOS__", JSON.stringify(datos).replace(/</g, "\\u003c")));
console.log(`leer.html con ${datos.length} capítulos y ${datos.reduce((a, x) => a + x.paginas.length, 0)} páginas (una página a la vez)`);
