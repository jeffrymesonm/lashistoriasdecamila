// armar-historia.mjs — hace las páginas de texto de historia/: una por capítulo publicado y un índice.
// Los textos están en portada/textos/capitulo-NN.md; los títulos, días y videos salen de contenido.js.
// Lo llama armar-sitio.mjs. historia/ se borra y se vuelve a hacer cada vez: no edites nada ahí, edita los textos.
//
// Cada texto empieza con sus datos (resumen, salen, pregunta, opciones y gano) y una línea en blanco. Después:
//   ## Un subtítulo
//   Un párrafo por bloque, separados con una línea en blanco.
//   ![Qué se ve en la viñeta](9)      ← la página 9 de ese capítulo
// `opciones: comentarios` es para las votaciones abiertas, sin tarjetas: ganó el comentario con más me gusta.
// `gano` se deja fuera mientras el resultado se cuente en un capítulo sin publicar; `gano: pendiente` si todavía no se sabe.
// Un especial (en contenido.js lleva `especial: "Especial de Navidad: 24 de diciembre"` en vez de `dia`) puede ir sin pregunta ni opciones;
// un capítulo del día sin votación lleva `sinVotacion: true` en contenido.js.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const OBLIGATORIOS = ["resumen", "salen"];

export function leerContenido(raiz) {
  const caja = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(raiz, "contenido.js"), "utf8"), caja);
  return JSON.parse(JSON.stringify(caja.window.CONTENIDO));
}

export function leerTexto(md, archivo) {
  const [cabeza, ...resto] = md.replace(/\r\n/g, "\n").trim().split(/\n{2,}/);
  const datos = Object.fromEntries(cabeza.split("\n").map((l) => {
    const m = l.match(/^(\w+):\s*(.+)$/);
    if (!m) throw new Error(`${archivo}: no entiendo la línea «${l}» del comienzo`);
    return [m[1], m[2].trim()];
  }));
  for (const k of OBLIGATORIOS) if (!datos[k]) throw new Error(`${archivo}: falta «${k}» al comienzo`);
  if (datos.pregunta && !datos.opciones) throw new Error(`${archivo}: hay pregunta pero falta «opciones» al comienzo`);
  if (datos.opciones && !datos.pregunta) throw new Error(`${archivo}: hay opciones pero falta «pregunta» al comienzo`);
  const bloques = resto.map((b) => {
    const vineta = b.match(/^!\[([^\]]+)\]\((\d+)\)$/);
    if (vineta) return { tipo: "vineta", alt: vineta[1], pagina: Number(vineta[2]) };
    if (b.startsWith("## ")) return { tipo: "subtitulo", texto: b.slice(3) };
    return { tipo: "parrafo", texto: b.replace(/\n/g, " ") };
  });
  return { ...datos, opciones: !datos.opciones || datos.opciones === "comentarios" ? [] : datos.opciones.split(" / "), bloques };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const faltan = (dias) => (dias === 1 ? "Falta 1 día" : `Faltan ${dias} días`);
const idYoutube = (s) => (String(s || "").match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];

const pagina = ({ titulo, descripcion, imagen, cuerpo, enIndice }) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)} · Las historias de Camila</title>
<meta name="description" content="${esc(descripcion)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${imagen}">
<meta property="og:site_name" content="Las historias de Camila">
<meta property="og:locale" content="es_LA">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#b39be3">
<link rel="icon" href="../juego/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../portada/img/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../portada/estilos.css">
</head>
<body>
<a class="saltar" href="#contenido">Saltar al contenido</a>

<header class="barra">
  <a class="logo" href="../index.html" aria-label="Las historias de Camila, inicio">
    <span class="logo-chico">las historias de</span>
    <span class="logo-grande">Camila</span>
  </a>
  <nav class="menu" aria-label="Secciones">
    <a href="../index.html#historieta">Historieta</a>
    <a href="../index.html#episodios">Episodios</a>
    <a href="../index.html#juego">Juegos</a>
    <a href="../index.html#redes">Redes</a>
  </nav>
  <a class="apoyar" href="../index.html#apoyo">Apoyar</a>
</header>

<main id="contenido" class="panel documento cuento">
${cuerpo}
</main>

<footer class="pie">
  <nav aria-label="Información de la página">
    <ul class="pie-enlaces">
      <li><a href="index.html"${enIndice ? ' aria-current="page"' : ""}>La historia en texto</a></li>
      <li><a href="../sobre.html">Sobre la serie</a></li>
      <li><a href="../sobre.html#contacto">Contacto</a></li>
      <li><a href="../privacidad.html">Privacidad</a></li>
      <li><a href="../terminos.html">Términos de uso</a></li>
    </ul>
  </nav>
  <small>© 2026 Las historias de Camila. Todos los derechos reservados.</small>
</footer>
</body>
</html>
`;

const miniatura = (c) => `../portada/miniaturas/${c.carpeta}.jpg`;
const enLector = (c, p = 1) => `../capitulos/leer.html#${c.carpeta}/${p}`;

function paginaCapitulo(c, t, { anterior, siguiente, boda, video }) {
  if (!c.especial && !c.sinVotacion && !t.pregunta) throw new Error(`capítulo ${c.num}: falta la votación (pregunta y opciones)`);
  const bloque = (b) => {
    if (b.tipo === "subtitulo") return `  <h2>${esc(b.texto)}</h2>`;
    if (b.tipo === "parrafo") return `  <p>${esc(b.texto)}</p>`;
    if (b.pagina < 1 || b.pagina > c.paginas) throw new Error(`capítulo ${c.num}: no tiene página ${b.pagina} (tiene ${c.paginas})`);
    const jpg = `../capitulos/${c.carpeta}/paginas/pag-${String(b.pagina).padStart(2, "0")}.jpg`;
    return `  <a class="vineta" href="${enLector(c, b.pagina)}"><img src="${jpg}" alt="${esc(b.alt)}" width="1080" height="1350" loading="lazy"></a>`;
  };
  const resultado = t.gano === "pendiente" ? "Todavía no hay resultado." : t.gano ? `Resultado: <b>${esc(t.gano)}</b>.` : `El resultado se cuenta en el capítulo ${c.num + 1}.`;
  const comoVotaron = t.opciones.length
    ? `eligió en Instagram entre ${t.opciones.map((o) => `«${esc(o)}»`).join(" y ")}`
    : "respondió en los comentarios de Instagram y ganó el que tuvo más me gusta";
  const vecino = (v, clase, rotulo) => (v ? `<a class="boton ${clase}" href="capitulo-${v.num}.html">${rotulo} ${v.num}: ${esc(v.titulo)}</a>` : "");
  return pagina({
    titulo: `Capítulo ${c.num}: ${c.titulo}`,
    descripcion: t.resumen,
    imagen: miniatura(c),
    cuerpo: `  <div class="cuento-cabeza">
    <a href="${enLector(c)}"><img src="${miniatura(c)}" alt="Portada del capítulo ${c.num}, ${esc(c.titulo)}" width="432" height="540"></a>
    <div>
      <h1>Capítulo ${c.num}: ${esc(c.titulo)}</h1>
      <p class="fecha">${c.especial ? `${esc(c.especial)}.` : `Día ${c.dia} de la cuenta regresiva. ${c.dia === boda ? "¡Hoy es la boda!" : `${faltan(boda - c.dia)} para la boda.`}`}</p>
      <p>${esc(t.resumen)}</p>
      <p><b>Salen:</b> ${esc(t.salen)}.</p>
      <div class="acciones">
        <a class="boton boton-rosa" href="${enLector(c)}">Leer la historieta</a>${video ? `
        <a class="boton" href="${video}" rel="noopener">Ver el video</a>` : ""}
      </div>
    </div>
  </div>

${t.bloques.map(bloque).join("\n")}

${t.pregunta ? `  <section class="en-corto">
    <h2>La votación: ${esc(t.pregunta)}</h2>
    <p>Al final del capítulo, el público ${comoVotaron}. ${resultado}</p>
  </section>

` : ""}  <nav class="acciones" aria-label="Más capítulos">
    ${[vecino(anterior, "", "← Capítulo"), vecino(siguiente, "boton-menta", "Capítulo"), '<a class="boton" href="index.html">Todos los capítulos</a>'].filter(Boolean).join("\n    ")}
  </nav>`,
  });
}

function paginaIndice(capitulos, textos) {
  const conDia = capitulos.filter((c) => !c.especial);
  return pagina({
    titulo: "La historia en texto",
    descripcion: "La historia de Camila contada en texto, capítulo por capítulo: qué pasó cada día de la cuenta regresiva y qué eligió el público en cada votación.",
    imagen: miniatura(capitulos[0]),
    enIndice: true,
    cuerpo: `  <h1>La historia en texto</h1>
  <p class="fecha">${capitulos.length} capítulos, desde el día ${conDia[0].dia} hasta el día ${conDia.at(-1).dia}${conDia.length < capitulos.length ? " y los especiales" : ""}.</p>
  <p>Aquí está la historieta de Camila contada con palabras, para ponerte al día sin pasar todas las páginas, para recordar en qué te quedaste o para seguirla con un lector de pantalla. Cada capítulo es un día de la cuenta regresiva para la boda de Daniela y termina con una votación: el público de Instagram elige y el siguiente capítulo cumple.</p>
  <p>Ojo: aquí se cuenta todo lo que pasa. Si prefieres descubrirlo con los dibujos, empieza por <a href="../capitulos/leer.html">la historieta</a>.</p>

  <ol class="cuento-lista">
${capitulos.map((c) => `    <li>
      <img src="${miniatura(c)}" alt="" width="432" height="540" loading="lazy">
      <div>
        <h2><a href="capitulo-${c.num}.html">Capítulo ${c.num}: ${esc(c.titulo)}</a></h2>
        <p>${esc(textos.get(c.num).resumen)}</p>
      </div>
    </li>`).join("\n")}
  </ol>`,
  });
}

// Solo salen los capítulos de contenido.js: un texto guardado antes de tiempo no se publica.
export function paginasDeHistoria(contenido, textos) {
  const con = contenido.capitulos.filter((c) => textos.has(c.num));
  const sinTexto = contenido.capitulos.filter((c) => !textos.has(c.num)).map((c) => c.num);
  if (!con.length) return { paginas: [], sinTexto };
  const paginas = [{ ruta: "historia/index.html", html: paginaIndice(con, textos) }];
  con.forEach((c, i) => {
    const episodio = c.especial ? undefined : contenido.videos.find((v) => v.dia === c.dia && v.tipo === "episodio");
    const id = idYoutube(episodio?.youtube);
    const video = id && `https://www.youtube.com/${episodio.horizontal ? "watch?v=" : "shorts/"}${id}`;
    const vecinos = { anterior: con[i - 1], siguiente: con[i + 1], boda: contenido.marcador.boda, video };
    paginas.push({ ruta: `historia/capitulo-${c.num}.html`, html: paginaCapitulo(c, textos.get(c.num), vecinos) });
  });
  return { paginas, sinTexto };
}

export function leerTextos(raiz) {
  const carpeta = path.join(raiz, "portada/textos");
  const textos = new Map();
  if (!fs.existsSync(carpeta)) return textos;
  for (const f of fs.readdirSync(carpeta)) {
    const m = f.match(/^capitulo-(\d+)\.md$/);
    if (m) textos.set(Number(m[1]), leerTexto(fs.readFileSync(path.join(carpeta, f), "utf8"), f));
  }
  return textos;
}

export function armarHistoria(raiz, destino = raiz) {
  const { paginas, sinTexto } = paginasDeHistoria(leerContenido(raiz), leerTextos(raiz));
  fs.rmSync(path.join(destino, "historia"), { recursive: true, force: true });
  if (paginas.length) fs.mkdirSync(path.join(destino, "historia"), { recursive: true });
  for (const p of paginas) fs.writeFileSync(path.join(destino, p.ruta), p.html);
  return { rutas: paginas.map((p) => p.ruta), sinTexto };
}
