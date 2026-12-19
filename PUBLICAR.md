# Cómo publicar lashistoriasdecamila

La carpeta del proyecto pesa unos 8 GB porque guarda todo el trabajo (capas, cuadros, herramientas, pruebas).
La página publicada solo necesita unos 135 MB. **Sube solo la carpeta `sitio/`, nunca la del proyecto.**

## Cada vez que cambies algo

1. Edita los originales (`contenido.js`, las páginas `.html`, `portada/`, `capitulos/leer.html`, `juego/`).
2. Si agregaste videos o capítulos: `node portada/armar-miniaturas.mjs`.
3. Arma la carpeta para subir: `node portada/armar-sitio.mjs https://lashistoriasdecamila.com`
   (sin el dominio también funciona, pero sin `sitemap.xml` y sin foto en la vista previa al compartir el enlace).
   Si al final dice `FALTAN`, no la subas: arregla lo que dice y vuelve a correrlo.
4. Sube el contenido de `sitio/` a tu hosting, reemplazando lo anterior.

## La primera vez

1. **Hosting.** Sirve cualquier hosting de páginas estáticas (por ejemplo Netlify, Cloudflare Pages o GitHub Pages).
   Todos usan solos el `404.html`.
2. **Dominio.** Es `lashistoriasdecamila.com`. Conéctalo al hosting desde el DNS del dominio y vuelve a armar `sitio/` (paso 3 de arriba).
3. **Google Search Console.** Agrega el dominio y envía `https://lashistoriasdecamila.com/sitemap.xml`.
4. **AdSense.** Solicítalo con el dominio ya funcionando. Cuando te aprueben:
   - Pega la etiqueta que te dan en el `<head>` de `index.html`, `sobre.html`, `privacidad.html`, `terminos.html` y `capitulos/leer.html`.
   - Guarda la línea de `ads.txt` que te dan en un archivo `ads.txt` en la carpeta del proyecto (al lado de `index.html`) y vuelve a armar `sitio/`: se copia solo.
   - En AdSense, **Privacidad y mensajes**: crea el mensaje de consentimiento para Europa, el Reino Unido y Suiza. La política de privacidad ya dice que se va a pedir.
5. **Anuncios del juego.** Son un programa aparte (H5 Games Ads): los pasos están en `juego/LEEME.md`.

## Lo que ya está

- Política de privacidad (`privacidad.html`), términos de uso (`terminos.html`) y página sobre la serie con contacto (`sobre.html#contacto`), enlazadas desde el pie de la página principal, el lector y el inicio del juego.
- Propinas por Ko-fi (https://ko-fi.com/lashistoriasdecamila): sección «Invítale unos fideos a Camila» y botón «Apoyar» en la página principal, aviso en la última página de la historieta y enlaces en `sobre.html` y `terminos.html`. Si cambias el usuario de Ko-fi, busca `ko-fi.com/` en esos archivos, en `capitulos/leer.html` y en `capitulos/herramientas/lector-plantilla.html`.
- `robots.txt`, `404.html`, ícono para el celular y datos para la vista previa al compartir.

## Pendiente

- **Cobro de Ko-fi.** Los pagos llegan por PayPal. Antes de anunciarlo, haz una propina pequeña de prueba desde otra cuenta.
- **Correo de contacto.** Hoy el contacto es solo por mensaje directo en Instagram. Si creas un correo para la página, agrégalo en `sobre.html` (Contacto), `privacidad.html` y `terminos.html` (Contacto).
- Si algún día agregas estadísticas (Google Analytics u otra), primero cambia la sección «Estadísticas» de `privacidad.html` y su fecha.
