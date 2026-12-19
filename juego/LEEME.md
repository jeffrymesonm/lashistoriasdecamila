# Glow-up de Camila

Un vestidor para el navegador con Camila y 6 personajes de su serie (Valeria, Daniela, la jefa, Mateo, Sebastián y el señor de los fideos): peinado, cara, ropa, zapatos y extras (Camila además uñas, lentes y color de ojos). La barra va de GLOW-DOWN a GLOW-UP; cada personaje tiene su botarga (disfraz inflable) y una pieza de lujo. Pantalla final para descargar o compartir la imagen, y puntos de anuncio listos para el programa **H5 Games Ads** de Google.

HTML, CSS y JavaScript simples, todo dibujado en código (SVG por capas). Sin framework, sin compilación y sin dependencias para jugar. La carga inicial pesa unos 225 KB; cada personaje (menos Camila) se carga al escogerlo (13–38 KB).

Diseño y plan: versión 1 en `docs/superpowers/specs/2026-12-06-glowup-de-camila-design.md`; fase 2 (caras, glow-down, personajes) en `docs/superpowers/specs/2026-12-10-juego-todos-los-personajes-design.md` y `docs/superpowers/plans/2026-12-10-juego-todos-los-personajes.md`. Las decisiones tomadas al construirla están en `.superpowers/sdd/2026-12-10-juego-todos-los-personajes/progress.md`.

## Cómo abrirlo

- Doble clic en `index.html` (funciona sin servidor), o
- desde cualquier servidor estático que sirva esta carpeta.

## Pruebas

Una sola vez: `npm install` dentro de `juego/` (instala `puppeteer-core`, solo para las pruebas; usa el Chrome o Edge que ya tengas).

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas de lógica en Node: estado y barra, partida y guardado, catálogos de los 7 personajes, caras, anuncios, compartir y peso. |
| `npm run test:navegador` | Escenarios en Chrome sin ventana: dibujo de cada pieza y color, pantallas, anuncios, tamaños de celular. Acepta un filtro: `npm run test:navegador anuncios`. |
| `npm run capturar -- todo` | Genera imágenes en `capturas/` para revisar el arte a ojo (`antes`, `pelo`, `ropa`, `caras`, `desastre`, `pantalla`, `final`…). Por personaje: `npm run capturar -- parecido <id>` (al lado de la serie), `piezas <id>` y `parecido-todos`. |

## Cómo está armado

```
index.html          pantallas (inicio, escoger personaje, vestidor, final) y ventanas (desbloquear, empezar de nuevo)
estilos.css         marca cartoon: tinta gruesa, sombras duras, Bagel Fat One + Zen Maru Gothic
config.js           direcciones e interruptores (lo único que se edita para publicar)
estado.js           estado del look y la barra glow() de -100 a 100 (lógica pura)
guardado.js         la partida: look de cada personaje, personajes desbloqueados (pasa el guardado de la v1)
catalogo.js         catálogo de Camila (junta piezas/*.js)
camila.js           renderizarPersonaje: arma el SVG de cualquier personaje juntando sus capas
personajes.js       registro de los 7 (quién es libre y quién va con anuncio) y carga de sus archivos
seleccion.js        tarjetas de "¿A quién le toca hoy?"     retratos.js   sus caras (GENERADO)
colores.js          nombre de cada color (para leerlo en voz alta)
piezas/             Camila: geometria, base, antes, pelo, ropa, unas-lentes-ojos, extras, caras, glow-down;
                    compartidos: caras.js (Automática), desastre.js (barro, manchas, chicle, nido, botargas),
                    vestuario.js (peinados, ropa, zapatos y extras que se adaptan al cuerpo de cada personaje)
personajes/<id>/    base.js (GENERADO desde la serie), piezas.js (su cuerpo y su receta), catalogo.js
herramientas/       extraer-rig.mjs + rigs/<id>.mjs (copiar un personaje de la serie), armar-retratos.mjs,
                    medir-cuerpo.mjs (solo desarrollo)
anuncios.js         el único enganche de anuncios
compartir.js        enlaces de salida, imagen del look, descargar y compartir
juego.js            conecta la interfaz
tests/              pruebas y herramienta de capturas
```

**Capas** (de atrás hacia adelante): pelo-atras, cuerpo (fijo), zapatos, ropa, pelo-medio, manos (fijo), mangas, cabeza (fija), flequillo, cara, uñas, pelo-frente, lentes, extras. Un catálogo con `zapatosEncima: true` dibuja los zapatos justo después de la ropa (personajes con pantalón).

**Guardado:** `localStorage['glowup-camila:v2']` = `{ v: 2, personajes: { <id>: look }, desbloqueados, ultimo }`. Si solo existe la clave de la versión 1 (`glowup-camila:v1`), su look pasa a Camila (la clave vieja no se borra).

Cada archivo `.js` funciona en el navegador (`Juego.<nombre>`) y en Node (`require`).

## config.js

| Clave | Para qué sirve |
|---|---|
| `SITIO_URL` | Dirección que aparece al pie de la imagen para compartir. Si la dejas en la provisional (`https://ejemplo.com/juego/`), en un sitio real el juego usa la dirección de la propia página; abierto como archivo se queda con la provisional. |
| `WEBTOON_URL` | Adónde lleva "Leer su historia". Por defecto `../capitulos/leer.html`; si el webtoon queda en otro dominio, pon la dirección completa. |
| `INSTAGRAM_URL` | Botón de Instagram (`https://instagram.com/camiglowup1`). |
| `ANUNCIOS_SIMULADOS` | Anuncio de mentira de 3 s, solo para desarrollo. No se puede encender en un sitio real: solo funciona abriendo el archivo con doble clic o en `localhost`, con `?anuncios-simulados` al final de la dirección. |
| `ANUNCIO_TIMEOUT_MS` | Tiempo máximo para que Google responda si hay un anuncio (8000). Si no responde, el juego sigue. |
| `ANUNCIO_MAX_MS` | Cuando el anuncio ya empezó, el límite anterior deja de aplicar (un anuncio real dura más de 8 s) y queda este tope largo (90000) por si algo se cuelga. |
| `ANUNCIO_ESPERA_LISTO_MS` | Con un bloqueador de anuncios, Google nunca avisa que está listo: se espera solo este rato (1500) con el botón en "Cargando…" y se sigue sin anuncio. |
| `ANUNCIO_SIMULADO_MS` | Duración del anuncio de mentira (3000). |
| `GOOGLE` | **Reservado: hoy nada del juego lo lee.** Los controles reales de Google van en su etiqueta y en un aviso de consentimiento (ver paso 7 abajo). |

Los enlaces de salida llevan `?utm_source=juego` para medir si el juego manda visitas al cómic.

## Cómo agregar una pieza

1. En el archivo de `piezas/` de su categoría, agrega un objeto con la forma `{ id, ranura, nombre, colores, dibujar(color, estado) }`. `colores` es un arreglo (el primero es el color de fábrica) o `null`; `dibujar` devuelve un fragmento SVG por capa, por ejemplo `{ ropa: '<g>…</g>' }`.
2. Agrégala a `piezas` dentro de ese archivo (el orden es el orden en pantalla; la original va siempre primero).
3. Corre `npm test`: el catálogo comprueba que las capas sean válidas y que no uses `url(#…)`, `<defs>`, degradados, clipPath, pattern ni mask. Las referencias por id dejan de funcionar cuando el primer dibujo con ese id está en una pantalla oculta, y la media de rayas se rompió así una vez.
4. Corre `npm run test:navegador` y `npm run capturar -- <nombre>` para verla.

Si agregas una pieza **especial** (con candado), ponle `especial: true`; se desbloquea con un anuncio con premio. Siempre debe quedar una alternativa no especial en su categoría, para llegar al 100 % sin anuncios.

## Cómo agregar un personaje de la serie

1. Escribe su receta en `herramientas/rigs/<id>.mjs` (escena, grupo raíz, qué selector va a qué capa, sus caras; mira las otras) y corre `node herramientas/extraer-rig.mjs generar herramientas/rigs/<id>.mjs` → `personajes/<id>/base.js`. Con `listar <escena> <selector>` ves su árbol.
2. Mide su cuerpo (`node herramientas/medir-cuerpo.mjs <id>`) y escribe su `geo` y su receta de piezas en `personajes/<id>/piezas.js`; su `catalogo.js` arma el look de la serie y las caras (copia uno de los otros).
3. Agrégalo a `personajes.js`, a `tests/unit/personajes-serie.test.js`, a `colores.test.js` y a `PORTADOS` / `CON_PIEZAS` en `tests/navegador.mjs`; corre `node herramientas/armar-retratos.mjs`.
4. Revisa `npm run capturar -- parecido <id>` y `piezas <id>` a tamaño completo.

## Anuncios

Hay cuatro puntos, y ningún otro: al tocar **Jugar**, al tocar **¡Listo!**, un anuncio con premio para desbloquear las piezas especiales (en Camila `novia`, `tacones`, `ondas` y `botarga`; en los demás su `botarga` y su pieza de lujo) y otro para desbloquear a **Mateo, Sebastián y el señor de los fideos**. Cambiar de personaje nunca pide anuncio. Nunca se pide hacer clic en un anuncio.

Mientras no esté conectado Google:
- el inicio y el final se saltan en silencio;
- las piezas especiales se desbloquean gratis (para que el juego esté completo y nadie se quede sin poder usarlas);
- el anuncio de mentira solo se ve en desarrollo.

Si más adelante falla el anuncio de Google (bloqueador, sin anuncio disponible, tiempo agotado), pasa lo mismo.

Cuando hay anuncios (Google o el de mentira), la ventana de desbloqueo lo dice claro ("Mira un anuncio corto para desbloquearla", botón "Ver anuncio"): un anuncio con premio debe ser una decisión de la persona. Sin anuncios dice solo "Desbloquear".

## Pasos tuyos para activar Google (esto no lo puede hacer el código)

1. **Dominio propio** para el sitio con el juego (no funciona desde tu PC ni desde una carpeta).
2. **Cuenta de AdSense aprobada** para ese dominio.
3. **Solicitar H5 Games Ads** (programa aparte, la aprobación no está garantizada). Revisa en ese momento las reglas vigentes: parte de la documentación de Google habla de una fase beta.
4. **Poner la etiqueta de Google en el mismo documento que el juego** (`index.html`), antes de `juego.js`, de modo que existan `window.adBreak` y `window.adConfig`. No hay que cambiar nada más: `juego.js` las detecta solo.
5. **Cambiar** `SITIO_URL` (y `WEBTOON_URL` si el cómic queda en otro dominio) en `config.js`.
6. **Revisar los nombres de parámetros de `adBreak`** en `anuncios.js` contra la documentación de Google de ese día (`type: 'start' | 'next' | 'reward'`, `adBreakDone`, `beforeReward`, `adViewed`, `adDismissed`).
7. **Decidir y configurar la privacidad de los anuncios.** El juego se pensó para 13 años en adelante; si esperas niños más chicos, hay que rehacer cómo se conectan los anuncios. `GOOGLE.noDirigidoANinos` y `GOOGLE.consentimiento` en `config.js` **no están conectados a nada**: son solo recordatorios. Lo que de verdad importa es configurarlo en Google (anuncios no personalizados o tratamiento para niños, según corresponda) y mostrar un aviso de consentimiento a visitantes del Espacio Económico Europeo y del Reino Unido.
8. **Política de privacidad:** ya existe (`../privacidad.html`, sección «Anuncios») y el inicio del juego la enlaza. Si cambias cómo funcionan los anuncios, actualízala.

## Pendiente

Más personajes (la vecina, el maestro de baile, Fideo…): se agregan como dice "Cómo agregar un personaje de la serie".
