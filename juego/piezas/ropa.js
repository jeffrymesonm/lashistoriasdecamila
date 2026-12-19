// piezas/ropa.js — ropa y zapatos nuevos de Camila. Los originales (hoodie y pantufla) viven en piezas/antes.js.
// La ropa dibuja en la capa 'ropa' (encima del cuerpo, debajo de las manos); los zapatos, en 'zapatos' (debajo de la ropa).
// Los vestidos largos terminan arriba del tobillo para que se vean los zapatos.
(function (global) {
  'use strict';
  const G = typeof require === 'function' ? require('./geometria.js') : global.Juego.piezas.geometria;
  const { TINTA, PIEL, trazo, mezclar, estrella, nube, pantalonNubes } = G;

  const T = trazo(6);
  const T5 = trazo(5);
  const espejo = (svg) => `<g transform="translate(560 0) scale(-1 1)">${svg}</g>`;
  const oscuro = (c, t = 0.15) => mezclar(c, '#000000', t);
  const claro = (c, t = 0.3) => mezclar(c, '#FFFFFF', t);
  const ropa = (id, nombre, colores, dibujar, extra = {}) => ({ id, ranura: 'ropa', nombre, colores, dibujar: (c, e) => ({ ropa: dibujar(c, e) }), ...extra });
  const calzado = (id, nombre, colores, dibujar, extra = {}) => ({ id, ranura: 'zapatos', nombre, colores, dibujar: (c, e) => ({ zapatos: dibujar(c, e) }), ...extra });

  // ───────────── partes que se repiten ─────────────
  const CUELLO_U = 'M188 580 Q 280 636 372 580';
  const torso = (color, largo = 930) =>
    `<path d="M188 580 Q 280 636 372 580 Q 424 588 438 626 L 452 ${largo} L 108 ${largo} L 122 626 Q 136 588 188 580 Z" fill="${color}" ${T}/>`;
  const cuelloU = (borde) => `<path d="${CUELLO_U}" fill="none" stroke="${TINTA}" stroke-width="15" stroke-linecap="round"/><path d="${CUELLO_U}" fill="none" stroke="${borde}" stroke-width="8" stroke-linecap="round"/>`;
  const mangaLarga = (color, borde) =>
    `<path d="M156 590 Q 120 580 96 620 Q 70 700 62 780 Q 58 830 60 872 L 124 872 Q 126 830 136 780 Q 152 710 160 650 Z" fill="${color}" ${T}/><rect x="56" y="858" width="72" height="30" rx="10" fill="${borde}" ${T5}/>`;
  const mangaCorta = (color) =>
    `<path d="M152 586 Q 114 590 92 632 L 84 702 L 152 714 Q 164 660 170 622 Z" fill="${color}" ${T}/>`;

  // ───────────── ropa ─────────────
  const pijamaNubes = ropa('pijama-nubes', 'Pijama de nubes', ['#F4A6C0', '#B8A6F0', '#9AD6F2', '#A8E0C5', '#F5D26B', '#F59A9A'], (color) => {
    const borde = oscuro(color, 0.18);
    const botones = [650, 710, 770, 830, 890].map((y) => `<circle cx="280" cy="${y}" r="7" fill="#FFFFFF" ${trazo(3)}/>`).join('');
    const nubes = [[206, 700], [354, 700], [206, 800], [354, 800], [236, 880], [324, 880]].map(([x, y]) => nube(x, y, '#FFFFFF')).join('');
    return pantalonNubes(color, '#FFFFFF') +
      torso(color, 948) + `<rect x="106" y="918" width="348" height="30" rx="9" fill="${borde}" ${T5}/>` +
      mangaLarga(color, borde) + espejo(mangaLarga(color, borde)) +
      cuelloU(borde) + `<path d="M280 622 L280 918" stroke="${borde}" stroke-width="4"/>` + botones + nubes;
  });

  const casual = ropa('casual', 'Casual', ['#FFFFFF', '#FF4B6E', '#5BC8F5', '#FFCE2E', '#7C5CFA', '#1C1410'], (color) => {
    const estampa = color === '#FFFFFF' ? '#FF4B6E' : color === '#FFCE2E' ? TINTA : '#FFFFFF';
    const jeans = `<path d="M126 940 L434 940 L404 1172 L316 1172 L292 1000 Q 280 984 268 1000 L244 1172 L156 1172 Z" fill="#4F7BC0" ${T}/>` +
      `<path d="M126 940 L434 940 L434 968 L126 968 Z" fill="#3F67A6" ${T5}/><circle cx="280" cy="954" r="7" fill="#FFCE2E" ${trazo(3)}/>` +
      `<path d="M149 1010 L167 1150 M411 1010 L393 1150" fill="none" stroke="#8FB0E0" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>` +
      `<path d="M150 976 Q 184 990 214 976 M346 976 Q 376 990 410 976" fill="none" stroke="#8FB0E0" stroke-width="4" stroke-linecap="round"/>`;
    const camiseta = torso(color, 936) + mangaCorta(color) + espejo(mangaCorta(color)) + cuelloU(oscuro(color, 0.2)) +
      `<polygon points="${estrella(280, 770, 52, 23)}" fill="${estampa}" ${trazo(4)}/>`;
    return jeans + camiseta;
  });

  const deportivo = ropa('deportivo', 'Deportivo', ['#7C5CFA', '#FF4B6E', '#5BC8F5', '#2FB57E', '#FFCE2E', '#1C1410'], (color) => {
    const borde = oscuro(color, 0.22);
    const joggers = `<path d="M118 946 L442 946 L416 1160 L318 1160 L292 1000 Q 280 984 268 1000 L242 1160 L144 1160 Z" fill="#3A3A4A" ${T}/>` +
      `<path d="M138 975 L152 1148 M422 975 L408 1148" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>` +
      `<rect x="144" y="1146" width="98" height="22" rx="8" fill="#2B2B3A" ${T5}/><rect x="318" y="1146" width="98" height="22" rx="8" fill="#2B2B3A" ${T5}/>`;
    const lineasManga = `<path d="M118 650 Q 92 730 84 850" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>`;
    const chaqueta = torso(color, 948) + `<rect x="106" y="916" width="348" height="32" rx="9" fill="${borde}" ${T5}/>` +
      mangaLarga(color, borde) + espejo(mangaLarga(color, borde)) + lineasManga + espejo(lineasManga) +
      cuelloU(borde) +
      `<path d="M280 624 L280 918" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/><circle cx="280" cy="636" r="6" fill="#FFCE2E" ${trazo(3)}/>` +
      `<path d="M168 840 L184 900 M392 840 L376 900" fill="none" stroke="${borde}" stroke-width="5" stroke-linecap="round"/>`;
    return joggers + chaqueta;
  });

  const fiesta = ropa('fiesta', 'Vestido de fiesta', ['#FF4B6E', '#7C5CFA', '#FFCE2E', '#5BC8F5', '#2FB57E', '#1C1410'], (color) => {
    const brillo = claro(color, 0.5);
    const borde = oscuro(color, 0.2);
    const lentejuelas = [[210, 760], [260, 820], [320, 770], [370, 830], [230, 870], [300, 880], [350, 720], [190, 720]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#FFFFFF" opacity=".85"/>`).join('');
    const tirantes = `<path d="M196 620 L192 572 M364 620 L368 572" fill="none" stroke="${TINTA}" stroke-width="13" stroke-linecap="round"/><path d="M196 620 L192 572 M364 620 L368 572" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>`;
    return `<path d="M174 690 L386 690 L458 932 Q 280 968 102 932 Z" fill="${color}" ${T}/>` +
      `<path d="M232 704 L192 940 M280 704 L280 952 M328 704 L368 940" fill="none" stroke="${borde}" stroke-width="4" opacity=".55"/>` + lentejuelas +
      `<path d="M176 612 Q 220 642 280 620 Q 340 642 384 612 L 386 700 L 174 700 Z" fill="${color}" ${T}/>` +
      `<rect x="172" y="688" width="216" height="20" rx="7" fill="${brillo}" ${T5}/>` + tirantes;
  });

  const invitada = ropa('invitada', 'Vestido de invitada', ['#B9A4EA', '#F28FA8', '#86C5A3', '#7FC8F0', '#E8B84A', '#8E2B4A'], (color) => {
    const borde = oscuro(color, 0.2);
    const flor = (x, y) => `<g><circle cx="${x}" cy="${y}" r="9" fill="#FFFFFF" opacity=".9"/><circle cx="${x}" cy="${y}" r="3.5" fill="${claro(color, 0.1)}"/></g>`;
    const flores = [[196, 780], [262, 840], [330, 790], [384, 860], [230, 940], [310, 960], [400, 980], [170, 1020], [280, 1050], [380, 1070]].map(([x, y]) => flor(x, y)).join('');
    const manga = `<path d="M152 590 Q 108 596 90 650 Q 120 690 160 690 Q 170 640 172 610 Z" fill="${color}" ${T}/>`;
    return `<path d="M168 696 L392 696 L474 1118 Q 280 1152 86 1118 Z" fill="${color}" ${T}/>` +
      `<path d="M230 712 L170 1100 M280 712 L280 1130 M330 712 L390 1100" fill="none" stroke="${borde}" stroke-width="4" opacity=".5"/>` + flores +
      `<path d="M86 1118 Q 280 1152 474 1118 L 470 1094 Q 280 1128 90 1094 Z" fill="${claro(color, 0.22)}" ${T5}/>` +
      `<path d="M184 584 L280 650 L376 584 Q 424 592 436 630 L 428 706 L 152 706 L 124 630 Q 136 592 184 584 Z" fill="${color}" ${T}/>` +
      manga + espejo(manga) +
      `<path d="M184 584 L280 650 L376 584" fill="none" stroke="${TINTA}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M184 584 L280 650 L376 584" fill="none" stroke="${borde}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="150" y="690" width="260" height="22" rx="7" fill="${borde}" ${T5}/>`;
  });

  // Vestido de novia (especial): corpiño sin tirantes, falda de tul con ondas en el borde, faja y perlas.
  const novia = ropa('novia', 'Vestido de novia', ['#FFFFFF', '#FFF3D6', '#FFE3EE', '#F0DDBB', '#E8E0FF', '#DDF1FB'], (color) => {
    const pliegue = oscuro(color, 0.12);
    const ondas = Array.from({ length: 14 }, (_, i) => 33 + 38 * i);
    const bordeTul = ondas.map((x) => `<circle cx="${x}" cy="1128" r="19" fill="${TINTA}" stroke="${TINTA}" stroke-width="12"/>`).join('') +
      ondas.map((x) => `<circle cx="${x}" cy="1128" r="19" fill="${color}"/>`).join('');
    const punto = (p0, p1, p2, t) => [0, 1].map((k) => (1 - t) * (1 - t) * p0[k] + 2 * t * (1 - t) * p1[k] + t * t * p2[k]);
    const perlas = [0, 1, 2, 3, 4, 5].flatMap((i) => [punto([168, 616], [224, 652], [280, 624], i / 5), punto([280, 624], [336, 652], [392, 616], i / 5)])
      .map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="5" fill="#FFFFFF" ${trazo(2.5)}/>`).join('');
    const brillos = [[120, 960], [200, 1020], [330, 980], [430, 1030], [260, 900], [380, 880], [90, 1060]]
      .map(([x, y]) => `<polygon points="${estrella(x, y, 8, 3.2)}" fill="#FFFFFF" stroke="${pliegue}" stroke-width="1.5"/>`).join('');
    return bordeTul +
      `<path d="M158 690 L402 690 Q 520 900 546 1126 Q 280 1176 14 1126 Q 40 900 158 690 Z" fill="${color}" ${T}/>` +
      `<path d="M232 708 Q 196 900 128 1112 M280 712 Q 280 920 280 1140 M328 708 Q 364 900 432 1112" fill="none" stroke="${pliegue}" stroke-width="4" opacity=".7" stroke-linecap="round"/>` + brillos +
      `<path d="M168 616 Q 224 652 280 624 Q 336 652 392 616 L 394 704 L 166 704 Z" fill="${color}" ${T}/>` + perlas +
      `<rect x="164" y="694" width="232" height="22" rx="8" fill="#FF8FAB" ${T5}/>` +
      `<ellipse cx="256" cy="705" rx="22" ry="12" transform="rotate(-12 256 705)" fill="#FF8FAB" ${T5}/><ellipse cx="304" cy="705" rx="22" ry="12" transform="rotate(12 304 705)" fill="#FF8FAB" ${T5}/><circle cx="280" cy="706" r="9" fill="#FF8FAB" ${T5}/>`;
  }, { especial: true });

  // ───────────── zapatos ─────────────
  const PIES = [200, 360]; // centros de las piernas

  const tenis = calzado('tenis', 'Tenis', ['#FFFFFF', '#FF4B6E', '#5BC8F5', '#FFCE2E', '#7C5CFA', '#1C1410'], (color) =>
    PIES.map((cx) =>
      `<path d="M${cx - 50} 1204 Q ${cx - 52} 1172 ${cx - 22} 1168 L ${cx + 16} 1168 Q ${cx + 46} 1178 ${cx + 56} 1204 Q ${cx + 58} 1230 ${cx + 42} 1232 L ${cx - 44} 1232 Q ${cx - 54} 1230 ${cx - 50} 1204 Z" fill="${color}" ${T}/>` +
      `<path d="M${cx + 8} 1212 Q ${cx + 30} 1198 ${cx + 54} 1212 L ${cx + 54} 1226 L ${cx + 8} 1226 Z" fill="#FFFFFF" opacity=".92"/>` +
      `<path d="M${cx - 24} 1182 L${cx + 4} 1182 M${cx - 20} 1194 L${cx + 10} 1194 M${cx - 16} 1206 L${cx + 14} 1206" fill="none" stroke="${color === '#FFFFFF' ? '#CED4DA' : '#FFFFFF'}" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="${cx - 58}" y="1222" width="116" height="16" rx="8" fill="#FFFFFF" ${T5}/>`).join(''));

  const sandalias = calzado('sandalias', 'Sandalias', ['#FFCE2E', '#FF4B6E', '#5BC8F5', '#7C5CFA', '#2FB57E', '#1C1410'], (color) =>
    PIES.map((cx) =>
      `<ellipse cx="${cx}" cy="1226" rx="64" ry="26" fill="${oscuro(color, 0.1)}" ${T5}/>` +
      `<ellipse cx="${cx}" cy="1214" rx="52" ry="22" fill="${PIEL}" ${T5}/>` +
      [-34, -17, 0, 17, 34].map((dx, i) => `<ellipse cx="${cx + dx}" cy="${1238 + (i === 2 ? 2 : 0)}" rx="9" ry="9" fill="${PIEL}" ${trazo(3)}/>`).join('') +
      `<path d="M${cx - 50} 1204 Q ${cx} 1176 ${cx + 50} 1204" fill="none" stroke="${TINTA}" stroke-width="16" stroke-linecap="round"/><path d="M${cx - 50} 1204 Q ${cx} 1176 ${cx + 50} 1204" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`).join(''));

  // Tacones de perfil: la punta apunta hacia afuera (el pie derecho tal cual; el izquierdo, en espejo).
  const tacones = calzado('tacones', 'Tacones', ['#FF4B6E', '#1C1410', '#FFFFFF', '#FFCE2E', '#7C5CFA', '#C0C0C8'], (color) => {
    const zapato = (cx, derecho) => {
      const forma =
        `<path d="M${cx - 34} 1224 L${cx - 10} 1240 L${cx - 14} 1274 L${cx - 28} 1274 L${cx - 38} 1246 Z" fill="${oscuro(color, 0.2)}" ${trazo(4)}/>` +
        `<path d="M${cx - 30} 1180 L${cx + 20} 1180 Q ${cx + 30} 1204 ${cx + 52} 1224 Q ${cx + 68} 1236 ${cx + 54} 1244 L${cx - 10} 1242 Q ${cx - 32} 1236 ${cx - 36} 1214 Z" fill="${color}" ${T}/>` +
        `<path d="M${cx - 22} 1198 Q ${cx - 18} 1222 ${cx - 6} 1232" fill="none" stroke="#FFFFFF" stroke-width="4" opacity=".6" stroke-linecap="round"/>`;
      return derecho ? forma : `<g transform="translate(${2 * cx} 0) scale(-1 1)">${forma}</g>`;
    };
    return zapato(PIES[0], false) + zapato(PIES[1], true);
  }, { especial: true });

  const api = { piezas: [pijamaNubes, casual, deportivo, fiesta, invitada, novia, tenis, sandalias, tacones] };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).ropa = api;
  }
})(globalThis);
