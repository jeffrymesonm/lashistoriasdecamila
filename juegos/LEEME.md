# Juegos de Camila

Tres juegos cortos hechos con los personajes de la serie. Son HTML, CSS y JavaScript simples: se abren con doble clic en `index.html` (la página que los reúne) y no hay que compilar nada. El juego del glow-up vive aparte, en `../juego/`.

| Carpeta | Juego | De qué va |
|---|---|---|
| `escondite/` | ¡Que no te reconozca! | Camila hace lo suyo sin que Valeria la vea. Cinco niveles (días 19, 21, 22, 26 y 30). En la boda la regla se voltea: se gana dejándose ver. |
| `fideo/` | Fideo, el espía | Fideo atrapa los lentes y esquiva la pintura de Valeria. Sin final: se juega por récord y por el ropero. |
| `pisotones/` | Cero pisotones | Salsa con Mateo, tres canciones (días 20, 23 y 30). Con diez pisotones se va por hielo. |

## Qué hay en cada carpeta

- `logica.js`: reglas, niveles y canciones, sin dibujar nada. Aquí se cambia la dificultad.
- `juego.js`: la partida, el dibujo y las pantallas.
- `escondite/muebles.js`: los muebles de los niveles.
- `comun/`: lo compartido. `motor.js` (lienzo, muñecos, efectos), `sonido.js` (música y efectos, hechos en el navegador), `base.js` (partida guardada, anuncios, pausa, enlaces a los capítulos), `estilos.css`, `objetos.js`, `munecos/` e `img/`.

## Cambios comunes

- **Dificultad del escondite:** en `escondite/logica.js`, `vel` (velocidad de Valeria), `alcance` (qué tan lejos ve), `ojo` (qué tan rápido reconoce) y `meta` (segundos para la tercera estrella).
- **Enlaces a capítulos:** `cap` en cada nivel o canción. Solo enlaza capítulos que ya están en `contenido.js`; si no, manda al lector.
- **Anuncios:** usan `../juego/anuncios.js`. Hay un corte cada vez que se termina una partida (ganada o perdida), antes de empezar la siguiente, y uno opcional para seguir después de perder. Google decide si en cada corte sale un anuncio. Mientras Google no esté conectado no sale ninguno y los premios se dan gratis. Para verlos de prueba, abre un juego con `?anuncios-simulados`.
- **Partida guardada:** en el navegador, con la clave `juegos-camila:v1`.

## Herramientas y pruebas

Usan el Chrome instalado y el `puppeteer-core` de `../juego/node_modules`. Desde esta carpeta:

```
node --test tests/unit/*.test.js          reglas, niveles y archivos
node tests/navegador.mjs                  robots que juegan los tres juegos (unos 20 segundos)
node herramientas/extraer.mjs [ids]       vuelve a sacar muñecos y fondos de los videos
node herramientas/tarjetas.mjs            vuelve a hacer las imágenes para compartir
```

`extraer.mjs` lee las escenas de la carpeta de la serie (`recetas.mjs` dice cuáles) y nunca escribe en ella.
