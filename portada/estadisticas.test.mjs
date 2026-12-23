// Pruebas de las estadísticas. Uso (desde la carpeta del proyecto): node --test portada/estadisticas.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const leer = (rel) => fs.readFileSync(path.join(raiz, rel), "utf8");
const CODIGO = leer("portada/estadisticas.js");
const ID = CODIGO.match(/const ID = "(G-[A-Z0-9]+)"/)[1];
const DOMINIO = "lashistoriasdecamila.com";
const GOOGLE = `https://www.googletagmanager.com/gtag/js?id=${ID}`;

// Corre estadisticas.js en un navegador de mentira.
function abrir({ guardado, host = DOMINIO, cookies = [], sinAlmacen = false, conBotonesAbajo = false } = {}) {
  const hacer = (extra = {}) => ({
    dataset: {}, hijos: [], enfocado: 0, hidden: false,
    setAttribute() {}, addEventListener(tipo, f) { this[tipo] = f; }, focus() { this.enfocado += 1; },
    append(...h) { this.hijos.push(...h); }, prepend(...h) { this.hijos.unshift(...h); }, ...extra,
  });
  const si = hacer({ dataset: { respuesta: "si" } });
  const no = hacer({ dataset: { respuesta: "no" } });
  const pie = hacer({ matches: () => true });
  const almacen = guardado ? { "camila-estadisticas": guardado } : {};
  const usar = (f) => (...a) => { if (sinAlmacen) throw new Error("bloqueado"); return f(...a); };
  const borradas = [];
  const head = hacer();
  const body = hacer();
  const caja = {
    URL, Date,
    location: { hostname: host },
    localStorage: { getItem: usar((k) => almacen[k] ?? null), setItem: usar((k, v) => { almacen[k] = v; }) },
    document: {
      head, body,
      currentScript: { src: `https://${host}/portada/estadisticas.js` },
      createElement: () => hacer({ querySelectorAll: () => [si, no], querySelector: () => si }),
      querySelector: (s) => (s.includes("#lector") ? (conBotonesAbajo ? {} : null) : pie),
      get cookie() { return cookies.join("; "); },
      set cookie(c) { borradas.push(c); },
    },
  };
  caja.window = caja;
  vm.runInNewContext(CODIGO, caja);
  return {
    si, no, almacen, borradas, ventana: caja, aviso: body.hijos[0], boton: pie.hijos[0].hijos[0],
    pedidos: () => head.hijos.map((h) => h.src).filter(Boolean),
    enviado: () => Array.from(caja.dataLayer || [], (a) => [...a]),
  };
}

test("la primera vez pregunta y no pide nada a Google", () => {
  const p = abrir();
  assert.equal(p.aviso.hidden, false);
  assert.deepEqual([p.pedidos(), p.enviado()], [[], []]);
  assert.ok(p.aviso.innerHTML.includes(`https://${DOMINIO}/privacidad.html#estadisticas`));
});

test("si dicen que sí, empieza una sola vez, con todo lo de publicidad negado", () => {
  const p = abrir();
  p.si.click();
  p.si.click();
  assert.deepEqual(p.pedidos(), [GOOGLE]);
  assert.equal(p.aviso.hidden, true);
  assert.equal(p.almacen["camila-estadisticas"], "si");
  const [permiso, , config] = p.enviado();
  assert.deepEqual({ ...permiso[2] }, { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  assert.equal(config[1], ID);
});

test("la respuesta vale para las páginas siguientes", () => {
  const si = abrir({ guardado: "si" });
  assert.deepEqual([si.aviso.hidden, si.pedidos()], [true, [GOOGLE]]);
  const no = abrir({ guardado: "no" });
  assert.deepEqual([no.aviso.hidden, no.pedidos()], [true, []]);
});

test("«Opciones de cookies» deja cambiar a no: se detiene, borra sus cookies y nada más", () => {
  const p = abrir({ guardado: "si", cookies: ["_ga=1", "_ga_ABC=2", "otra=3"] });
  p.boton.click();
  assert.equal(p.aviso.hidden, false);
  p.no.click();
  assert.equal(p.ventana[`ga-disable-${ID}`], true);
  assert.deepEqual([...new Set(p.borradas.map((c) => c.split("=")[0]))], ["_ga", "_ga_ABC"]);
  assert.equal(p.boton.enfocado, 1);
});

test("en la computadora no cuenta visitas, y sin almacenamiento también funciona", () => {
  const local = abrir({ host: "localhost" });
  local.si.click();
  assert.deepEqual(local.pedidos(), []);
  const bloqueado = abrir({ sinAlmacen: true });
  bloqueado.si.click();
  assert.deepEqual(bloqueado.pedidos(), [GOOGLE]);
});

test("en el lector, el juego y /links el aviso sale arriba, donde no tapa los botones", () => {
  assert.equal(abrir().aviso.className, "aviso-datos");
  assert.equal(abrir({ conBotonesAbajo: true }).aviso.className, "aviso-datos arriba");
  assert.match(leer("capitulos/leer.html"), /id="lector"/);
  assert.match(leer("juego/index.html"), /id="app"/);
  assert.match(leer("links/index.html"), /class="links"/);
});

test("cada tipo de página tiene un pie donde poner el botón", () => {
  for (const [archivo, clase] of [["index.html", "pie-enlaces"], ["sobre.html", "pie-enlaces"], ["privacidad.html", "pie-enlaces"], ["terminos.html", "pie-enlaces"], ["portada/armar-historia.mjs", "pie-enlaces"], ["capitulos/leer.html", "legal"], ["juego/index.html", "enlaces-pie"], ["links/index.html", "links-pagina"]]) {
    assert.match(leer(archivo), new RegExp(`class="${clase}"`), archivo);
    assert.ok(CODIGO.includes(`.${clase}`), clase);
  }
});

test("la política nombra las cookies y lo que se guarda", () => {
  const politica = leer("privacidad.html");
  assert.match(politica, /id="estadisticas"/);
  for (const dato of [`_ga_${ID.slice(2)}`, "camila-estadisticas"]) assert.ok(politica.includes(dato), dato);
});
