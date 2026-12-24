// logica.js — las cuentas de "Fideo, el espía" (sin dibujar nada): dificultad, tiros de Valeria, hileras de objetos y premios.
(function (global) {
  'use strict';
  const LUGARES = [
    { id: 'despedida', dia: 21, nombre: 'La despedida', vale: 'valeria', piso: 0.62 },
    { id: 'boutique', dia: 22, nombre: 'La boutique', vale: 'valeria', piso: 0.6 },
    { id: 'parque', dia: 29, nombre: 'El parque', vale: 'valeria', piso: 0.6 },
    { id: 'boda', dia: 30, nombre: '¡La boda!', vale: 'valeria-boda', piso: 0.6 },
  ];
  const DURA_LUGAR = 26;
  const PUNTOS = { lentes: 10, anillo: 25, corazon: 30, ramo: 100, fideos: 15, gotero: 60 };
  const ROPERO = [
    { id: 'nada', icono: '🎀', nombre: 'Moñito', meta: 0 },
    { id: 'lentes', icono: '👓', nombre: 'Lentes', meta: 500 },
    { id: 'cojin', icono: '💍', nombre: 'Anillos', meta: 2000 },
    { id: 'maleta', icono: '🧳', nombre: 'Maleta', meta: 5000 },
    { id: 'ramo', icono: '💐', nombre: 'Ramo', meta: 10000 },
  ];
  const GRAVEDAD = 820;

  // nivel 0 → 1 a lo largo de unos dos minutos y sigue subiendo despacito
  const nivelEn = (t) => Math.min(1.4, t / 105);
  const mezclar = (a, b, n) => a + (b - a) * Math.min(1, n);
  const ritmo = (t) => {
    const n = nivelEn(t);
    return { espera: mezclar(2.7, 1.05, n), aviso: mezclar(0.8, 0.48, n), caida: mezclar(175, 320, n), hilera: mezclar(1.5, 0.95, n), vale: mezclar(120, 260, n) };
  };
  // Combo → multiplicador
  const multiplicador = (combo) => (combo >= 60 ? 5 : combo >= 36 ? 4 : combo >= 20 ? 3 : combo >= 8 ? 2 : 1);

  // Un tiro que pasa por (xf, yf) después de T segundos, saliendo de (x, y). Siempre sube y luego cae.
  function apuntar(x, y, xf, yf, T) { return { vx: (xf - x) / T, vy: (yf - y) / T - (GRAVEDAD * T) / 2 }; }

  // Los tiros de una cubetada. tipo: 'uno' | 'tres' | 'lluvia'
  function cubetada(tipo, x, y, fideo, azar = Math.random) {
    const T = Math.max(0.55, Math.min(1.05, (y - fideo.y) / 900 + 0.35));
    if (tipo === 'uno') return [{ ...apuntar(x, y, fideo.x, fideo.y, T), r: 32 }];
    if (tipo === 'tres') return [-1, 0, 1].map((k) => ({ ...apuntar(x, y, fideo.x + k * 190, fideo.y, T), r: 27 }));
    const libre = Math.floor(azar() * 5); // deja siempre un hueco para pasar
    return [0, 1, 2, 3, 4].filter((i) => i !== libre).map((i) => ({ ...apuntar(x, y, 72 + i * 144, y - 340, 2.05 + azar() * 0.25), r: 26 }));
  }
  function tipoDeTiro(t, azar = Math.random) {
    const a = azar();
    if (t < 12) return 'uno';
    if (t < 30) return a < 0.65 ? 'uno' : 'tres';
    return a < 0.36 ? 'uno' : a < 0.7 ? 'tres' : 'lluvia';
  }

  // Una hilera de objetos que baja: da gusto seguirla con el dedo.
  function hilera(t, azar = Math.random) {
    const forma = ['recta', 'ola', 'diagonal', 'corazonada'][Math.floor(azar() * 4)];
    const x0 = 110 + azar() * 500, n = 5;
    const cosas = [];
    for (let i = 0; i < n; i++) {
      const x = forma === 'ola' ? x0 + Math.sin(i * 1.1) * 90 : forma === 'diagonal' ? x0 + (x0 < 360 ? 1 : -1) * i * 62 : forma === 'corazonada' ? x0 + (i % 2 ? 58 : -58) : x0;
      cosas.push({ tipo: 'lentes', x: Math.max(60, Math.min(660, x)), dy: -i * 74 });
    }
    if (azar() < 0.4) cosas[n - 1].tipo = 'anillo';
    return cosas;
  }
  // Lo especial que sale de vez en cuando. vidas: si faltan corazones, salen más seguido.
  function especial(vidas, azar = Math.random) {
    const a = azar();
    if (vidas < 3 && a < 0.4) return 'corazon';
    if (a < 0.72) return 'fideos';
    return 'ramo';
  }
  const ganados = (record) => ROPERO.filter((r) => record >= r.meta).map((r) => r.id);
  const siguiente = (record) => ROPERO.find((r) => record < r.meta) || null;

  const api = { LUGARES, DURA_LUGAR, PUNTOS, ROPERO, GRAVEDAD, nivelEn, ritmo, multiplicador, apuntar, cubetada, tipoDeTiro, hilera, especial, ganados, siguiente };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.LogicaFideo = api;
})(globalThis);
