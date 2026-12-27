// portada.js — arma la página principal con lo que hay en contenido.js (window.CONTENIDO).
(() => {
  const C = window.CONTENIDO;
  const $ = (id) => document.getElementById(id);
  const GUARDA_LECTOR = "camila-lector-posicion"; // la misma clave que usa capitulos/leer.html
  const LECTOR = "capitulos/leer.html";

  // Crea un elemento: el("a", { href: "#", class: "x" }, hijo1, "texto", …). Todo el texto va con textContent.
  const el = (tag, attrs = {}, ...hijos) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const h of hijos) if (h != null) n.append(h);
    return n;
  };
  const dias = (n) => (n === 1 ? "1 día" : `${n} días`);
  const miniVideo = (v) => `portada/miniaturas/${v.id}.jpg`;
  const miniCap = (c) => `portada/miniaturas/${c.carpeta}.jpg`;
  const enlaceCap = (c, pagina = 1) => `${LECTOR}#${c.carpeta}/${pagina}`;

  // Acepta el link completo de YouTube (watch, shorts, youtu.be, embed) o solo el código de 11 letras.
  const idYoutube = (s) => {
    if (!s) return "";
    const m = String(s).match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/);
    if (m) return m[1];
    return /^[\w-]{11}$/.test(String(s).trim()) ? String(s).trim() : "";
  };
  const instagram = C.redes.find((r) => r.red === "instagram" && r.url);

  // ---------- Marcador de la portada ----------
  const { dia, glowup, boda, nuevaHistoria } = C.marcador;
  const faltan = Math.max(0, boda - dia);
  $("titulo").textContent = faltan === 0 ? "¡Ya no falta nada!" : `${faltan === 1 ? "Falta" : "Faltan"} ${dias(faltan)} para la boda.`;
  $("diasFaltan").parentElement.replaceChildren(...(faltan > 0
    ? ["Boda en ", el("b", {}, String(faltan)), faltan === 1 ? " día" : " días"]
    : nuevaHistoria ? ["Nueva historia el ", el("b", {}, nuevaHistoria)] : ["¡Daniela ya se casó!"]));
  $("numGlow").textContent = `${glowup} %`;
  $("pieAhora").textContent = `Día ${dia}`;

  // Una sola entrada al abrir: caen las fotos y se llena la barra.
  document.body.classList.add("cargando");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.body.classList.remove("cargando");
    $("barraGlow").style.width = `${Math.min(100, Math.max(0, glowup))}%`;
  }));

  // ---------- "Te quedaste en…" (lo guarda el lector) ----------
  try {
    const g = localStorage.getItem(GUARDA_LECTOR);
    if (g) {
      const [ci, pi] = g.split("/").map(Number);
      const cap = C.capitulos.find((c) => c.num === ci + 1);
      if (cap && pi >= 0 && pi < cap.paginas && !(ci === 0 && pi === 0)) {
        const aviso = $("seguir");
        aviso.append(
          `Te quedaste en el capítulo ${cap.num}, página ${pi + 1}. `,
          el("a", { href: enlaceCap(cap, pi + 1) }, "Seguir leyendo"),
        );
        aviso.hidden = false;
      }
    }
  } catch { /* sin localStorage: no pasa nada */ }

  // ---------- Historieta ----------
  const totalPaginas = C.capitulos.reduce((a, c) => a + c.paginas, 0);
  $("resumenCaps").textContent =
    `Cada capítulo es un día de la cuenta regresiva. Ya van ${C.capitulos.length} capítulos y ${totalPaginas} páginas, para leer una por una.`;
  const ultimoCap = C.capitulos[C.capitulos.length - 1];
  for (const c of C.capitulos) {
    $("listaCaps").append(el("li", {},
      el("a", { class: "cap", href: enlaceCap(c) },
        c === ultimoCap ? el("span", { class: "nuevo" }, "Nuevo") : null,
        el("img", { src: miniCap(c), alt: "", width: 432, height: 540, loading: "lazy" }),
        el("span", {},
          el("span", { class: "cap-num" }, `Capítulo ${c.num}`),
          el("span", { class: "cap-titulo" }, c.titulo),
        ),
      ),
    ));
  }

  // ---------- Episodios: calendario ----------
  const reproductor = $("reproductor");
  const abrirVideo = (v, id) => {
    $("tituloVideo").textContent = v.titulo;
    $("marcoVideo").replaceChildren(el("iframe", {
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      title: v.titulo,
      allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
      allowfullscreen: true,
      referrerpolicy: "strict-origin-when-cross-origin",
    }));
    reproductor.classList.toggle("horizontal", Boolean(v.horizontal));
    reproductor.showModal();
  };
  const cerrarVideo = () => reproductor.close();
  reproductor.addEventListener("close", () => $("marcoVideo").replaceChildren());
  reproductor.addEventListener("click", (e) => { if (e.target === reproductor) cerrarVideo(); });
  $("cerrarVideo").addEventListener("click", cerrarVideo);

  const ROTULOS = { episodio: "Episodio", extra: "Escena extra", especial: "Especial" };
  const tarjetaVideo = (v) => {
    const yt = idYoutube(v.youtube);
    const foto = el("span", { class: "video-foto" },
      el("img", { src: miniVideo(v), alt: "", width: 360, height: 640 }),
      el("span", { class: `tipo tipo-${v.tipo}` }, ROTULOS[v.tipo] || "Episodio"),
      el("span", { class: "play", "aria-hidden": "true" }),
    );
    const titulo = el("span", { class: "video-titulo" }, v.titulo);
    // Abierta con doble clic (file://), YouTube no deja ver el video dentro de la página (error 153):
    // ahí se abre en YouTube. En la página publicada se ve dentro.
    if (yt && location.protocol !== "file:") return el("button", { class: "video", type: "button", onclick: () => abrirVideo(v, yt) }, foto, titulo);
    if (yt) {
      foto.append(el("span", { class: "donde" }, "Ver en YouTube"));
      return el("a", { class: "video", href: `https://www.youtube.com/${v.horizontal ? "watch?v=" : "shorts/"}${yt}`, target: "_blank", rel: "noopener" }, foto, titulo,
        el("span", { class: "visualmente-oculto" }, " (se abre YouTube)"));
    }
    const destino = v.instagram || instagram?.url;
    if (!destino) return el("div", { class: "video" }, foto, titulo);
    // Con el link del reel se abre ese video; sin él, solo el perfil (y la tarjeta lo dice).
    const exacto = Boolean(v.instagram);
    foto.append(el("span", { class: "donde" }, exacto ? "Ver en Instagram" : "Ir al perfil"));
    return el("a", { class: "video", href: destino, target: "_blank", rel: "noopener" }, foto, titulo,
      el("span", { class: "visualmente-oculto" }, exacto ? " (se abre en Instagram)" : " (se abre el perfil de Instagram)"));
  };

  const mostrarDia = (d) => {
    for (const b of $("calendario").querySelectorAll(".dia")) b.setAttribute("aria-pressed", String(Number(b.dataset.dia) === d));
    const vids = C.videos.filter((v) => v.dia === d);
    const cap = C.capitulos.find((c) => c.dia === d);
    const cont = $("diaElegido");
    cont.replaceChildren(el("h3", {}, `Día ${d}`));
    if (vids.length) cont.append(el("ul", { class: "videos" }, ...vids.map((v) => el("li", {}, tarjetaVideo(v)))));
    if (cap) {
      cont.append(el("a", { class: "leer-dia", href: enlaceCap(cap) },
        el("img", { src: miniCap(cap), alt: "", width: 432, height: 540, loading: "lazy" }),
        el("span", {}, el("small", {}, "Este día en la historieta"), el("b", {}, `Capítulo ${cap.num}: ${cap.titulo}`)),
      ));
    }
  };

  const conContenido = (d) => C.videos.some((v) => v.dia === d) || C.capitulos.some((c) => c.dia === d);
  let elegido = 0;
  for (let d = 0; d <= boda; d++) {
    if (d <= dia && conContenido(d)) {
      elegido = d;
      $("calendario").append(el("button", {
        class: "dia", type: "button", "data-dia": d, "aria-pressed": "false", "aria-label": `Día ${d}`,
        onclick: () => mostrarDia(d),
      }, String(d)));
    } else if (d === boda) {
      $("calendario").append(el("span", { class: "dia-futuro dia-boda", title: "La boda" }, "Boda"));
    } else {
      $("calendario").append(el("span", { class: "dia-futuro", title: d <= dia ? `Día ${d}` : "Todavía no pasa", "aria-hidden": "true" }, d <= dia ? String(d) : "?"));
    }
  }
  mostrarDia(elegido);

  // ---------- Redes ----------
  const ICONOS = {
    instagram: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="5" width="38" height="38" rx="12" fill="#fff" stroke="#22162b" stroke-width="3.5"/><circle cx="24" cy="24" r="9" fill="none" stroke="#22162b" stroke-width="3.5"/><circle cx="35" cy="13" r="2.6" fill="#22162b"/></svg>',
    youtube: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="9" width="42" height="30" rx="10" fill="#fff" stroke="#22162b" stroke-width="3.5"/><path d="M20 17 L32 24 L20 31 Z" fill="#22162b"/></svg>',
    tiktok: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M27 6 h7 c0 5 4 9 9 9 v7 c-3.5 0 -6.5 -1 -9 -3 v13 c0 6.5 -5 11 -11.5 11 S11 38.5 11 32 s5 -11.5 11.5 -11.5 c0.5 0 1 0 1.5 0.1 v7.2 c-0.5 -0.2 -1 -0.3 -1.5 -0.3 c-2.5 0 -4.5 2 -4.5 4.5 s2 4.5 4.5 4.5 s4.5 -2 4.5 -4.5 Z" fill="#fff" stroke="#fff" stroke-width="1" stroke-linejoin="round"/></svg>',
  };
  for (const r of C.redes.filter((x) => x.url)) {
    const a = el("a", { class: `red red-${r.red}`, href: r.url, target: "_blank", rel: "noopener" });
    a.innerHTML = ICONOS[r.red] || "";
    a.append(el("span", {}, el("b", {}, r.nombre), r.usuario ? el("small", {}, r.usuario) : null));
    $("listaRedes").append(el("li", {}, a));
  }
})();
