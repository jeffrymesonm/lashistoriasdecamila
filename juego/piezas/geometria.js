// piezas/geometria.js — medidas y utilidades de dibujo compartidas por el cuerpo y las piezas (lienzo de 560×1280).
// Las medidas salen de capitulos/camila-cap01/refs/camila_antes_cuerpo.png (también de 560×1280).
(function (global) {
  'use strict';

  const TINTA = '#1C1410';
  const PIEL = '#E9B590';
  const RUBOR = '#F4A29E';

  const trazo = (ancho = 6) => `stroke="${TINTA}" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round"`;

  const aHex = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  const canales = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // mezclar('#A69FBE', '#000000', 0.18) → el color a oscurecido un 18 %
  function mezclar(a, b, t) {
    const [ra, ga, ba] = canales(a);
    const [rb, gb, bb] = canales(b);
    return '#' + aHex(ra + (rb - ra) * t) + aHex(ga + (gb - ga) * t) + aHex(ba + (bb - ba) * t);
  }

  function estrella(cx, cy, R, r, puntas = 5) {
    const puntos = [];
    for (let i = 0; i < puntas * 2; i++) {
      const radio = i % 2 === 0 ? R : r;
      const ang = -Math.PI / 2 + (i * Math.PI) / puntas;
      puntos.push(`${(cx + radio * Math.cos(ang)).toFixed(1)},${(cy + radio * Math.sin(ang)).toFixed(1)}`);
    }
    return puntos.join(' ');
  }

  // Cada mano cuelga con la palma al frente y los 5 dedos a la vista (así se ven las uñas).
  // Un "dedo" es un rectángulo redondeado, con giro opcional alrededor de su extremo superior.
  function crearMano(lado) {
    const cx = lado === 'izq' ? 80 : 480;
    const interior = lado === 'izq' ? 1 : -1; // hacia el cuerpo
    const palma = { x: cx - 33, y: 862, w: 66, h: 54, rx: 22 };
    const largos = lado === 'izq' ? [30, 38, 42, 36] : [36, 42, 38, 30]; // de afuera hacia adentro
    const nombres = lado === 'izq' ? ['menique', 'anular', 'medio', 'indice'] : ['indice', 'medio', 'anular', 'menique'];
    const pulgar = {
      id: 'pulgar',
      x: interior === 1 ? cx + 18 : cx - 18 - 20,
      y: 876,
      w: 20,
      h: 46,
      giro: interior === 1 ? -20 : 20,
    };
    const dedos = largos.map((largo, i) => ({
      id: nombres[i],
      x: cx - 32 + i * 16.5,
      y: 898,
      w: 15,
      h: 18 + largo, // 18 queda dentro de la palma
      giro: 0,
    }));
    const digitos = [pulgar, ...dedos].map((d) => ({
      ...d,
      transformacion: d.giro ? `rotate(${d.giro} ${d.x + d.w / 2} ${d.y})` : '',
    }));
    return { lado, cx, palma, digitos };
  }

  const manos = { izq: crearMano('izq'), der: crearMano('der') };
  const todosLosDigitos = () => ['izq', 'der'].flatMap((l) => manos[l].digitos.map((d) => ({ ...d, lado: l })));

  // Uñas sobre los 10 dedos. forma: 'cortas' | 'largas' | 'estrellitas'; color 'natural' = sin esmalte.
  function dibujarUnas(color, forma) {
    const relleno = color === 'natural' ? '#F6CDB4' : color;
    return todosLosDigitos()
      .map((d) => {
        const w = d.w - 4;
        const x = d.x + 2;
        const y = d.y + d.h - 15;
        const giro = d.transformacion ? ` transform="${d.transformacion}"` : '';
        const estrellita = forma === 'estrellitas' ? `<polygon points="${estrella(x + w / 2, y + 6, 4.4, 1.9)}" fill="#FFFFFF"/>` : '';
        return `<g data-una="1"${giro}><rect x="${x}" y="${y}" width="${w}" height="${forma === 'largas' ? 28 : 12}" rx="${w / 2}" fill="${relleno}" stroke="${TINTA}" stroke-opacity=".35" stroke-width="1.5"/>${estrellita}</g>`;
      })
      .join('');
  }

  // Nube de pijama con un corazón debajo.
  function nube(x, y, relleno = '#FFE3EE') {
    const k = 1.25;
    return `<g fill="${relleno}"><circle cx="${x - 8 * k}" cy="${y}" r="${7 * k}"/><circle cx="${x}" cy="${y - 5 * k}" r="${8.5 * k}"/><circle cx="${x + 9 * k}" cy="${y}" r="${7 * k}"/><rect x="${x - 14 * k}" y="${y - k}" width="${29 * k}" height="${8 * k}" rx="${4 * k}"/></g>` +
      `<path d="M${x} ${y + 25} l-3.6 -4.4 a2.3 2.3 0 0 1 3.6 -2.8 a2.3 2.3 0 0 1 3.6 2.8 Z" fill="${relleno}"/>`;
  }

  // Pantalón de pijama de nubes: dos piernas separadas; arriba las tapa el dobladillo de la prenda de arriba.
  function pantalonNubes(color, relleno = '#FFE3EE') {
    const nubes = [996, 1040, 1084, 1128]
      .flatMap((y, i) => (i % 2 === 0 ? [138, 212, 330, 404] : [174, 246, 366, 432]).map((x) => nube(x, y, relleno)))
      .join('');
    return `<path d="M104 948 L272 948 L266 1166 Q 184 1180 98 1166 Z" fill="${color}" ${trazo(6)}/><path d="M288 948 L456 948 L462 1166 Q 376 1180 294 1166 Z" fill="${color}" ${trazo(6)}/>${nubes}`;
  }

  const api = {
    ANCHO: 560,
    ALTO: 1280,
    TINTA,
    PIEL,
    RUBOR,
    PANTALON: '#F4A6C0',
    // Colores de pelo: el primero es el castaño oscuro de Camila; todos los peinados comparten la paleta.
    PALETA_PELO: ['#3B2620', '#1C1410', '#7A4B2A', '#D9A441', '#B5442B', '#7C5CFA'],
    // Uñas: "natural" (sin esmalte) primero. Armazones: la tinta de Camila primero. Ojos: el café de Camila primero.
    PALETA_UNAS: ['natural', '#FF4B6E', '#FF8FAB', '#7C5CFA', '#5BC8F5', '#FFCE2E', '#2FB57E', '#1C1410'],
    PALETA_MARCOS: ['#1C1410', '#FF4B6E', '#5BC8F5', '#FFCE2E', '#7C5CFA', '#C0C0C8'],
    PALETA_OJOS: ['#4A2F23', '#B5772F', '#3E8E5A', '#3C78D8', '#7A8793', '#7C5CFA'],
    trazo,
    mezclar,
    estrella,
    nube,
    dibujarUnas,
    pantalonNubes,
    cabeza: { cx: 280, cy: 388, rx: 160, ry: 168 },
    ojos: { izq: { x: 218, y: 410 }, der: { x: 344, y: 405 } },
    manos,
    todosLosDigitos,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const J = (global.Juego = global.Juego || {});
    (J.piezas = J.piezas || {}).geometria = api;
  }
})(globalThis);
