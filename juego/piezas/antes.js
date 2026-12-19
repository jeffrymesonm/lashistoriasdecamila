// piezas/antes.js — las piezas originales de Camila: su look "antes" del Capítulo 1.
// Las paletas completas y las demás piezas de cada ranura se agregan en piezas/pelo.js, ropa.js, etc.
// Los atributos data-* llevan valor ("1") para que el SVG sea XML válido.
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;
  const { TINTA, PIEL, PANTALON, trazo, mezclar, estrella } = G;

  const pieza = (id, ranura, nombre, colores, dibujar) => ({ id, ranura, nombre, colores, dibujar });

  // ───────────── pelo: moño gigante enredado con un lápiz clavado ─────────────
  const conGorro = (estado) => Boolean(estado && estado.extras && Object.hasOwn(estado.extras, 'gorro'));

  function peloAtras(color, gorro = false) {
    const circulos = [[252, 142, 70], [338, 120, 76], [300, 176, 72]];
    const contorno = circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${TINTA}" stroke="${TINTA}" stroke-width="12"/>`).join('');
    const relleno = circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join('');
    const melena = `<path d="M135 330 C 62 420 66 640 104 716 Q 148 742 186 704 L 186 560 L 374 560 L 374 704 Q 412 742 456 716 C 494 640 498 420 425 330 Z" fill="${color}" ${trazo(6)}/>`;
    return melena + (gorro ? '' : `<g data-mono="1">${contorno}${relleno}</g>`);
  }

  function peloFrente(color, gorro = false) {
    const claro = mezclar(color, '#FFFFFF', 0.22);
    const flequillo = `<path d="M128 350 C 118 262 190 204 280 204 C 370 204 442 262 432 350 L 420 326 L 396 342 L 376 308 L 352 334 L 326 298 L 300 328 L 274 294 L 250 330 L 226 300 L 202 334 L 176 306 L 152 342 Z" fill="${color}" ${trazo(6)}/>`;
    const remolinos = `<g fill="none" stroke="${claro}" stroke-width="6" stroke-linecap="round"><path d="M230 120 q28 -34 70 -8 q34 22 0 52"/><path d="M318 90 q36 -6 50 22 q10 26 -16 36"/><path d="M262 190 q24 -16 46 4"/></g>`;
    const mechones = `<g fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"><path d="M196 96 q-44 -16 -30 -52"/><path d="M186 160 q-48 4 -52 -30"/><path d="M402 92 q40 -22 26 -54"/><path d="M424 168 q44 -6 40 -42"/><path d="M270 60 q-8 -34 18 -46"/></g>`;
    const lapiz = `<g data-lapiz="1" transform="translate(205 92) rotate(34)">
      <rect x="-26" y="-11" width="26" height="22" rx="8" fill="#FF8FAB" ${trazo(5)}/>
      <rect x="0" y="-11" width="16" height="22" fill="#CED4DA" ${trazo(5)}/>
      <rect x="16" y="-11" width="190" height="22" fill="#FFD43B" ${trazo(5)}/>
      <polygon points="206,-11 256,0 206,11" fill="#F6D9A8" ${trazo(5)}/>
      <polygon points="242,-3.5 256,0 242,3.5" fill="${TINTA}"/>
    </g>`;
    return gorro ? flequillo : flequillo + remolinos + mechones + lapiz;
  }

  // Con el gorro puesto, el moño y el lápiz quedan debajo (no se asoman por arriba).
  const monoLapiz = pieza('mono-lapiz', 'pelo', 'Moño con lápiz', G.PALETA_PELO, (color, estado) => ({
    'pelo-atras': peloAtras(color, conGorro(estado)),
    'pelo-frente': peloFrente(color, conGorro(estado)),
  }));

  // ───────────── ropa: hoodie gigante con gatito desteñido y pantalón de pijama de nubes ─────────────
  function hoodie(color) {
    const oscuro = mezclar(color, '#000000', 0.07);
    const borde = mezclar(color, '#000000', 0.12);
    const gato = mezclar(color, '#FFFFFF', 0.2);
    const rasgosGato = mezclar(gato, '#000000', 0.1);
    const T = trazo(6);

    const pantalon = G.pantalonNubes(PANTALON);

    const torso = `<path d="M176 604 L384 604 Q 440 610 452 640 L 494 946 L 66 946 L 108 640 Q 120 610 176 604 Z" fill="${color}" ${T}/><rect x="62" y="930" width="436" height="34" rx="10" fill="${borde}" ${trazo(5)}/>`;

    const manga = `<path d="M158 560 Q 112 548 76 590 Q 46 660 40 760 Q 36 820 40 872 L 132 872 Q 128 820 142 760 Q 158 690 162 630 Q 164 590 158 560 Z" fill="${color}" ${T}/><rect x="36" y="858" width="98" height="36" rx="12" fill="${borde}" ${trazo(5)}/>`;
    const mangas = `${manga}<g transform="translate(560 0) scale(-1 1)">${manga}</g>`;

    const bolsillo = `<path d="M196 852 L364 852 L394 928 L166 928 Z" fill="${oscuro}" ${trazo(5)}/>`;
    const capucha = `<path d="M170 598 Q 280 520 390 598 L 372 646 Q 280 696 188 646 Z" fill="${oscuro}" ${trazo(5)}/><path d="M246 556 L314 556 L314 590 Q 280 620 246 590 Z" fill="${PIEL}"/><path d="M246 556 L246 590 Q 280 620 314 590 L 314 556" fill="none" ${trazo(5)}/>`;
    const cordones = `<g fill="none" stroke-linecap="round"><path d="M242 604 L238 690 M318 604 L322 636" stroke="${TINTA}" stroke-width="12"/><path d="M242 604 L238 690 M318 604 L322 636" stroke="#F8F9FA" stroke-width="6"/></g>`;
    const gatito = `<g fill="${gato}"><circle cx="280" cy="716" r="54"/><path d="M236 684 L240 638 L272 666 Z"/><path d="M324 684 L320 638 L288 666 Z"/></g><g fill="${rasgosGato}"><ellipse cx="262" cy="714" rx="5" ry="6"/><ellipse cx="298" cy="714" rx="5" ry="6"/><path d="M274 728 L286 728 L280 736 Z"/></g>`;
    const manchas = `<path d="M340 790 q10 -18 32 -8 q22 10 8 30 q-14 12 -34 4 q-14 -10 -6 -26 Z" fill="#8C6851"/><g fill="#E8892F"><circle cx="240" cy="790" r="5"/><circle cx="260" cy="810" r="4"/><circle cx="386" cy="669" r="5"/><circle cx="224" cy="690" r="4"/></g><ellipse cx="208" cy="646" rx="16" ry="9" transform="rotate(-18 208 646)" fill="#E6FCF5" stroke="#9AD6C4" stroke-width="2"/>`;

    return pantalon + torso + mangas + bolsillo + capucha + cordones + gatito + manchas;
  }

  const hoodieNubes = pieza('hoodie-nubes', 'ropa', 'Hoodie y pijama de nubes', ['#8F87A8', '#E5667F', '#6CBFE8', '#E9B93A', '#7CBF8E', '#4A4A5A'], (color) => ({ ropa: hoodie(color) }));

  // ───────────── zapatos: una media de rayas y una pantufla de conejo ─────────────
  function zapatos(rayas) {
    const T = trazo(6);
    // Media de rayas: óvalo blanco con franjas del color `rayas`, dibujadas con arcos del propio óvalo (sin degradados:
    // las referencias url(#id) dejan de funcionar si el primer dibujo con ese id está en una pantalla oculta).
    const m = { cx: 188, cy: 1198, rx: 90, ry: 32 };
    const bandas = 7;
    const medioAncho = (y) => m.rx * Math.sqrt(Math.max(0, 1 - ((y - m.cy) / m.ry) ** 2));
    const punto = (x, y) => `${(m.cx + x).toFixed(1)} ${y.toFixed(1)}`;
    const franjas = [1, 3, 5]
      .map((i) => {
        const y1 = m.cy - m.ry + (i * 2 * m.ry) / bandas;
        const y2 = m.cy - m.ry + ((i + 1) * 2 * m.ry) / bandas;
        const a1 = medioAncho(y1);
        const a2 = medioAncho(y2);
        return `<path d="M${punto(-a1, y1)} L${punto(a1, y1)} A ${m.rx} ${m.ry} 0 0 1 ${punto(a2, y2)} L${punto(-a2, y2)} A ${m.rx} ${m.ry} 0 0 1 ${punto(-a1, y1)} Z" fill="${rayas}"/>`;
      })
      .join('');
    const media = `<ellipse cx="${m.cx}" cy="${m.cy}" rx="${m.rx}" ry="${m.ry}" fill="#FFFFFF"/>${franjas}<ellipse cx="${m.cx}" cy="${m.cy}" rx="${m.rx}" ry="${m.ry}" fill="none" ${T}/>`;
    const oreja = (x, giro) => `<g transform="rotate(${giro} ${x + 13} 1194)"><rect x="${x}" y="1128" width="26" height="68" rx="13" fill="#FFF0F6" ${trazo(5)}/><rect x="${x + 7}" y="1140" width="12" height="40" rx="6" fill="#FFC2D6"/></g>`;
    const conejo = `${oreja(330, -8)}${oreja(382, 8)}<ellipse cx="372" cy="1200" rx="100" ry="34" fill="#FFF0F6" ${T}/><circle cx="348" cy="1196" r="5" fill="${TINTA}"/><circle cx="396" cy="1196" r="5" fill="${TINTA}"/><ellipse cx="372" cy="1209" rx="6" ry="4" fill="#FF8FAB"/>`;
    return media + conejo;
  }

  const pantuflaConejo = pieza('pantufla-conejo', 'zapatos', 'Media de rayas y pantufla de conejo', ['#FF6B6B', '#5BC8F5', '#FFCE2E', '#7C5CFA', '#6FBF73', '#FF8FAB'], (color) => ({ zapatos: zapatos(color) }));

  // ───────────── uñas: cortas y naturales ─────────────
  const cortas = pieza('cortas', 'unas', 'Uñas cortas', G.PALETA_UNAS, (color) => ({ unas: G.dibujarUnas(color, 'cortas') }));

  // ───────────── lentes: redondos y chuecos, con cinta en el puente ─────────────
  function lentes(color) {
    const lente = (cx, cy, r) => `<circle data-lente="1" cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,0.18)" stroke="${color}" stroke-width="9"/>`;
    return `<g>${lente(218, 405, 52)}<g transform="rotate(-4 344 395)">${lente(344, 395, 50)}</g>
      <path d="M268 398 Q282 384 294 392" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
      <path d="M167 399 L124 391 M394 389 L438 380" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
      <g data-cinta="1" transform="rotate(-10 280 394)"><rect x="263" y="381" width="34" height="26" rx="3" fill="#F8F9FA" ${trazo(3)}/><path d="M270 389h20 M270 397h20" stroke="#CED4DA" stroke-width="2"/></g></g>`;
  }

  const redondosCinta = pieza('redondos-cinta', 'lentes', 'Redondos con cinta', G.PALETA_MARCOS, (color) => ({ lentes: lentes(color) }));

  // ───────────── ojos: solo guarda el color; los ojos los dibuja la cara (piezas/caras.js) con este color ─────────────
  const ojosPieza = pieza('ojos', 'ojos', 'Color de ojos', G.PALETA_OJOS, (color) => ({ cara: `<g data-color-ojos="${color}"/>` }));

  // ───────────── extras que Camila trae en su look "antes" ─────────────
  const pecas = pieza('pecas', 'extras', 'Pecas', null, () => {
    const puntos = [[198, 468], [210, 477], [228, 466], [332, 466], [350, 477], [363, 468]];
    return { cara: `<g data-pecas="1" fill="#B8704A">${puntos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8"/>`).join('')}</g>` };
  });

  const ojeras = pieza('ojeras', 'extras', 'Ojeras', null, () => ({
    cara: `<g data-ojeras="1" fill="none" stroke="#9F86C8" stroke-width="8" stroke-linecap="round"><path d="M192 440 Q218 454 246 440"/><path d="M316 434 Q344 448 372 434"/></g>`,
  }));

  const curita = pieza('curita', 'extras', 'Curita de estrella', null, () => ({
    extras: `<polygon data-curita="1" points="${estrella(313, 538, 21, 9.5)}" fill="#FFD43B" ${trazo(4)}/>`,
  }));

  // El pajarito vive en el moño, medio escondido; con cualquier otro peinado (o con el gorro) se posa en el hombro izquierdo (nunca hay dos).
  const enElMono = (estado) => estado.piezas.pelo.id === 'mono-lapiz' && !conGorro(estado);
  const pajarito = pieza('pajarito', 'extras', 'Pajarito', null, (color, estado) => ({
    extras: `<g data-pajarito="1" data-lugar="${enElMono(estado) ? 'mono' : 'hombro'}"${enElMono(estado) ? '' : ' transform="translate(-188 494)"'}>
      <path d="M322 64 L306 74 L326 74 Z" fill="#4DABF7" ${trazo(4)}/>
      <circle cx="338" cy="58" r="19" fill="#74C0FC" ${trazo(5)}/>
      <path d="M326 64 Q336 82 352 66 Q340 56 326 64 Z" fill="#4DABF7" ${trazo(4)}/>
      <path d="M354 52 L370 58 L354 64 Z" fill="#FF922B" ${trazo(4)}/>
      <circle cx="346" cy="52" r="3" fill="${TINTA}"/></g>`,
  }));

  const api = { piezas: [monoLapiz, hoodieNubes, pantuflaConejo, cortas, redondosCinta, ojosPieza, pecas, ojeras, curita, pajarito] };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).antes = api;
  }
})(globalThis);
