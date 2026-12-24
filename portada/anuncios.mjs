// anuncios.mjs — La etiqueta de Google AdSense y las páginas que la llevan. armar-sitio.mjs la pone en el <head>
// de esas páginas cuando arma sitio/; los originales no la llevan.
//
// Solo la llevan las páginas con texto: Google pide texto para aprobar AdSense, y la historieta son dibujos.
// - capitulos/leer.html: agrégala aquí cuando AdSense apruebe la página (PUBLICAR.md).
// - juego/: sus anuncios son otro programa (juego/LEEME.md).
// - links/ y 404.html: no tienen contenido propio, y Google no deja poner anuncios en páginas así.
// La misma cuenta es la de discovercabarete.com y discoversosua.com.

/** El código de editor de AdSense. Es público: va en cada página con anuncios y en ads.txt. */
export const CLIENTE = "ca-pub-2685050044287241";

/** La etiqueta que da AdSense: la cuenta a la que pertenece la página y el script de los anuncios. */
export const ETIQUETA = `<meta name="google-adsense-account" content="${CLIENTE}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENTE}" crossorigin="anonymous"></script>`;

/** La línea de ads.txt que da AdSense. f08c47fec0942fa0 es el número de Google, igual para todas las cuentas. */
export const LINEA_ADS_TXT = `google.com, ${CLIENTE.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0`;

const CON_ANUNCIOS = new Set(["index.html", "sobre.html", "privacidad.html", "terminos.html"]);

/**
 * Si una página publicada lleva anuncios.
 * @param {string} rel - La página, desde la carpeta del proyecto (por ejemplo "historia/capitulo-3.html").
 * @returns {boolean}
 */
export function llevaAnuncios(rel) {
  return CON_ANUNCIOS.has(rel) || /^historia\/[^/]+\.html$/.test(rel);
}

/**
 * Pone la etiqueta justo antes de </head>.
 * @param {string} html - La página.
 * @param {string} rel - Su ruta, para el mensaje de error.
 * @returns {string} La página con la etiqueta.
 * @throws {Error} Si la página ya la tiene o no tiene </head>.
 */
export function ponerAnuncios(html, rel) {
  if (html.includes("google-adsense-account") || html.includes("adsbygoogle.js")) throw new Error(`${rel}: ya tiene la etiqueta de AdSense; quítala del original, la pone armar-sitio.mjs`);
  const fin = html.indexOf("</head>");
  if (fin < 0) throw new Error(`${rel}: no encontré </head> para poner la etiqueta de AdSense`);
  return `${html.slice(0, fin)}${ETIQUETA}\n${html.slice(fin)}`;
}
