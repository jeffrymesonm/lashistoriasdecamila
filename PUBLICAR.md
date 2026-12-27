# Cómo publicar lashistoriasdecamila

La carpeta del proyecto pesa unos 8 GB porque guarda todo el trabajo (capas, cuadros, herramientas, pruebas).
La página publicada solo necesita unos 135 MB: el repo lleva solo eso (lo decide `.gitignore`) y los originales se quedan en la computadora.

## Cada vez que cambies algo

1. Edita los originales (`contenido.js`, las páginas `.html`, `portada/`, `capitulos/leer.html`, `juego/`).
2. Si agregaste videos o capítulos: `node portada/armar-miniaturas.mjs`.
3. Si agregaste un capítulo, escribe también su texto en `portada/textos/capitulo-NN.md` (copia el formato de uno que ya esté). De ahí salen su página en `historia/`, el índice y el sitemap. Sin texto, el capítulo se publica igual, pero sin página propia, y el paso 4 te lo avisa. Haz el texto antes de correr `armar-lector.mjs`, para que el lector lo enlace.
4. Comprueba que todo esté: `node portada/armar-sitio.mjs https://lashistoriasdecamila.com`. Si al final dice `FALTAN`, arregla lo que dice antes de subir.
5. Súbelo a GitHub (`git add -A`, `git commit`, `git push`). GitHub arma el sitio y lo publica solo en unos minutos
   (`.github/workflows/publicar.yml`; se ve en la pestaña **Actions** del repo).

El repo `jeffrymesonm/lashistoriasdecamila` es **público**: no guardes ahí claves, correos privados ni capítulos sin publicar.

## La primera vez

1. **Hosting.** GitHub Pages, desde el repo `jeffrymesonm/lashistoriasdecamila`.
2. **Dominio.** `lashistoriasdecamila.com`, en Namecheap → Advanced DNS. Borra los registros que vienen de fábrica y agrega:
   - Cuatro registros **A**, host `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Un registro **CNAME**, host `www`: `jeffrymesonm.github.io`.
   Cuando el dominio ya apunte ahí, en GitHub → Settings → Pages marca **Enforce HTTPS**.
3. **Google Search Console.** Agrega el dominio y envía `https://lashistoriasdecamila.com/sitemap.xml`.
4. **AdSense.** La cuenta es la misma de discovercabarete.com y discoversosua.com (`ca-pub-2685050044287241`). Ya está hecho:
   - La etiqueta: `armar-sitio.mjs` la pone en el `<head>` de `index.html`, `sobre.html`, `privacidad.html`, `terminos.html` y todas las páginas de `historia/`. No la pegues en los originales: saldría dos veces, y `armar-sitio.mjs` se detiene con un aviso. Qué páginas la llevan lo dice `portada/anuncios.mjs`.
   - `ads.txt`, en la carpeta del proyecto: se copia solo a `sitio/`.
   - `capitulos/leer.html` no la lleva: solo tiene dibujos, y Google pide páginas con texto. Cuando AdSense apruebe la página, agrégalo en `portada/anuncios.mjs`.
   - **Anuncios entre capítulos.** El lector carga la página de nuevo solo al cambiar de capítulo, para que ahí pueda salir una viñeta (el anuncio de pantalla completa de Google). Al activarlas, en AdSense → Anuncios automáticos → Superpuestos: activa las viñetas, elige cada cuánto (de 1 minuto a 1 hora) y **apaga los activadores adicionales**; si no, también saldrían a mitad de un capítulo, por ejemplo después de 30 segundos sin tocar la pantalla.

   Lo que falta, en AdSense: pedir la revisión de `lashistoriasdecamila.com` y, en **Privacidad y mensajes**, crear el mensaje de consentimiento para Europa, el Reino Unido y Suiza. La política de privacidad ya dice que se va a pedir.
5. **Anuncios del juego.** Son un programa aparte (H5 Games Ads): los pasos están en `juego/LEEME.md`.

## Lo que ya está

- La historia en texto: una página por capítulo (`https://lashistoriasdecamila.com/historia/`), enlazada desde la portada, el lector y los pies de página. Los textos se editan en `portada/textos/`; `historia/` se hace sola. Google pide texto suficiente para aprobar AdSense, y la historieta sola son imágenes. Pruebas: `node --test portada/historia.test.mjs`.
- Política de privacidad (`privacidad.html`), términos de uso (`terminos.html`) y página sobre la serie con contacto (`sobre.html#contacto`), enlazadas desde el pie de la página principal, el lector y el inicio del juego.
- Propinas por Ko-fi (https://ko-fi.com/lashistoriasdecamila): sección «Invítale unos fideos a Camila» con el panel de Ko-fi y botón «Apoyar» en la página principal, aviso en la última página de la historieta y enlaces en `sobre.html` y `terminos.html`. Si cambias el usuario de Ko-fi, busca `ko-fi.com/` en esos archivos, en `links/index.html`, en `capitulos/leer.html` y en `capitulos/herramientas/lector-plantilla.html`.
- Página para la bio: `https://lashistoriasdecamila.com/links` (`links/index.html`), con la historieta, los juegos, YouTube, Instagram, TikTok y Ko-fi.
- Estadísticas con Google Analytics (`G-C6GHGLR0CD`), solo para quien acepta el aviso: `portada/estadisticas.js`. `armar-sitio.mjs` lo agrega a todas las páginas; si cambias lo que recoge, cambia también «Estadísticas» en `privacidad.html` y su fecha.
- `robots.txt`, `404.html`, ícono para el celular y datos para la vista previa al compartir.

## Pendiente

- **Cobro de Ko-fi.** Los pagos llegan por PayPal. Antes de anunciarlo, haz una propina pequeña de prueba desde otra cuenta.
- **Correo de contacto.** Hoy el contacto es solo por mensaje directo en Instagram. Si creas un correo para la página, agrégalo en `sobre.html` (Contacto), `privacidad.html` y `terminos.html` (Contacto).
- **Anuncios y estadísticas.** La etiqueta de AdSense ya está. Cuando AdSense apruebe la página y el mensaje para Europa esté hecho, revisa `portada/estadisticas.js`: hoy niega todo lo de publicidad (`ad_storage` y las otras dos), y en Europa saldrían dos avisos, el de Google y el nuestro. Hay que unirlos.
