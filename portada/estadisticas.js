// estadisticas.js — cuenta las visitas con Google Analytics, solo a quien acepta el aviso.
// armar-sitio.mjs agrega este archivo a todas las páginas que se publican; en los originales no está.
//
// Pone el aviso (una sola vez: la respuesta se guarda en el navegador) y el botón «Opciones de cookies» en el pie,
// para cambiar la respuesta. Mientras no digan que sí, no se pide nada a Google Analytics. Si dicen que no después
// de un sí, las estadísticas se detienen y se borran sus cookies.
// Solo cuenta en el dominio publicado: abrir la página en la computadora no suma visitas (el aviso sí sale).
// Todo lo de publicidad va negado. Lo que hace este archivo está contado en privacidad.html (Estadísticas): si
// cambias uno, cambia el otro.
// Los estilos van aquí porque las páginas no comparten hoja: el lector y el juego tienen la suya.
(() => {
  "use strict";

  const ID = "G-C6GHGLR0CD";
  const DOMINIO = "lashistoriasdecamila.com";
  const GUARDA = "camila-estadisticas"; // "si" o "no"
  // El pie de cada tipo de página: portada y textos, lector, juego, links.
  const PIES = ".pie-enlaces, .legal, .enlaces-pie, .links-pagina";

  const ESTILOS = `
.aviso-datos { position: fixed; left: 16px; right: 16px; bottom: 16px; z-index: 60; margin: 0; padding: 16px 18px;
  background: #fff; color: #22162b; border: 3px solid #22162b; border-radius: 22px; box-shadow: 5px 5px 0 #22162b;
  font-size: 1rem; font-weight: 700; line-height: 1.45; text-align: left; }
.aviso-datos.arriba { top: 16px; bottom: auto; }
.aviso-datos[hidden] { display: none; }
.aviso-datos p { margin: 0; }
.aviso-datos a { color: inherit; font-weight: 900; }
.aviso-datos-botones { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
.aviso-datos-botones button { font: inherit; font-weight: 900; color: #22162b; background: #ffd447; cursor: pointer;
  padding: 10px 12px; border: 3px solid #22162b; border-radius: 999px; box-shadow: 3px 3px 0 #22162b; }
.aviso-datos-botones button:active { transform: translate(3px, 3px); box-shadow: none; }
.aviso-datos :focus-visible { outline: 3px solid #22162b; outline-offset: 3px; }
.opciones-cookies { font: inherit; font-weight: 900; color: inherit; background: none; border: 0; padding: 0; cursor: pointer;
  text-decoration: underline; }
.pie-enlaces .opciones-cookies { display: inline-block; padding: 6px 14px; border: 2px solid #22162b; border-radius: 999px;
  background: #fff; text-decoration: none; box-shadow: 2px 2px 0 #22162b; }
.pie-enlaces .opciones-cookies:hover { background: #ffd447; }
@media (min-width: 700px) { .aviso-datos { right: auto; width: 400px; } }`;

  // La carpeta del sitio, para enlazar privacidad.html desde cualquier página.
  const raiz = new URL("../", document.currentScript.src).href;
  const enVivo = location.hostname === DOMINIO;
  let contando = false;
  let volverA = null;

  const respuesta = () => {
    try { return localStorage.getItem(GUARDA); } catch { return null; } // sin almacenamiento: se pregunta otra vez
  };
  const guardar = (r) => {
    try { localStorage.setItem(GUARDA, r); } catch { /* la respuesta vale solo para esta página */ }
  };

  function empezar() {
    if (!enVivo) return;
    window[`ga-disable-${ID}`] = false;
    if (contando) return;
    contando = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); }; // Google pide `arguments`, no una lista
    window.gtag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    });
    window.gtag("js", new Date());
    window.gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    document.head.append(s);
  }

  function parar() {
    window[`ga-disable-${ID}`] = true;
    for (const c of document.cookie.split(";")) {
      const nombre = c.split("=")[0].trim();
      if (nombre !== "_ga" && !nombre.startsWith("_ga_")) continue;
      for (const dominio of ["", `; domain=.${location.hostname}`]) {
        document.cookie = `${nombre}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${dominio}`;
      }
    }
  }

  const estilos = document.createElement("style");
  estilos.textContent = ESTILOS;
  document.head.append(estilos);

  // Las dos respuestas se ven igual a propósito.
  const aviso = document.createElement("section");
  // En el lector, el juego y /links los botones están abajo: ahí el aviso sale arriba, para no taparlos.
  aviso.className = document.querySelector("#lector, #app, #marco, .links") ? "aviso-datos arriba" : "aviso-datos";
  aviso.setAttribute("aria-label", "Cookies");
  aviso.hidden = true;
  aviso.innerHTML = `<p>¿Podemos contar tu visita con Google Analytics? Usa cookies y nos muestra qué les gusta más.
    <a href="${raiz}privacidad.html#estadisticas">Qué datos recoge</a></p>
  <div class="aviso-datos-botones"><button type="button" data-respuesta="si">Acepto</button><button type="button" data-respuesta="no">No, gracias</button></div>`;
  document.body.prepend(aviso); // de primero, para que el teclado llegue antes

  for (const b of aviso.querySelectorAll("[data-respuesta]")) {
    b.addEventListener("click", () => {
      guardar(b.dataset.respuesta);
      if (b.dataset.respuesta === "si") empezar();
      else parar();
      aviso.hidden = true;
      if (volverA) volverA.focus({ preventScroll: true });
      volverA = null;
    });
  }

  const pie = document.querySelector(PIES);
  if (pie) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "opciones-cookies";
    boton.textContent = "Opciones de cookies";
    boton.addEventListener("click", () => {
      volverA = boton;
      aviso.hidden = false;
      aviso.querySelector("[data-respuesta]").focus({ preventScroll: true });
    });
    if (pie.matches("ul")) {
      const li = document.createElement("li");
      li.append(boton);
      pie.append(li);
    } else {
      const ultimo = [...pie.querySelectorAll("a")].pop();
      ultimo.after(" · ", boton);
    }
  }

  if (respuesta() === "si") empezar();
  else if (respuesta() !== "no") aviso.hidden = false;
})();
