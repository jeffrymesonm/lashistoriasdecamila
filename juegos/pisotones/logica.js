// logica.js — las canciones de "Cero pisotones" y las reglas del compás (sin dibujar nada).
// La salsa se baila en 1, 2, 3 … 5, 6, 7: el 4 y el 8 se descansan. Cada compás son 8 corcheas; los pasos caen en 0, 2 y 4.
(function (global) {
  'use strict';
  // Pasos por compás: 'x' un paso (izquierdo y derecho se turnan solos), 'V' una vuelta, '.' nada.
  const P = {
    uno: 'x.......', dos: 'x...x...', basico: 'x.x.x...', rapido: 'x.x.xx..', cha: 'x.x.xxx.', vuelta: 'x.x.V...', solo: 'V.......', sincopa: 'x..x..x.', nada: '........',
  };
  const CANCIONES = [
    {
      id: 'ensayo', dia: 20, cap: 21, nombre: 'El ensayo', lugar: 'La academia', fondo: 'academia', camila: 'camila-uniforme', mateo: 'mateo-botas', botas: true,
      dicho: 'Mateo trae botas de acero. Por algo será.', bpm: 124, entrada: 2, vuelo: 1.75,
      partes: [
        { acordes: ['Am', 'Dm', 'E7', 'Am'], capas: 'clave maraca bajo', pasos: ['uno', 'uno', 'dos', 'dos'] },
        { acordes: ['Am', 'Dm', 'E7', 'Am'], capas: 'clave maraca conga bajo piano', pasos: ['dos', 'basico', 'dos', 'basico'] },
        { acordes: ['F', 'G', 'E7', 'Am', 'F', 'G', 'E7', 'E7'], capas: 'clave maraca conga bajo piano', pasos: ['basico', 'basico', 'basico', 'dos', 'basico', 'basico', 'basico', 'solo'], melodia: [[0, 69, 2], [2, 72, 2], [4, 77, 3], [8, 74, 2], [10, 71, 2], [12, 79, 3], [16, 76, 2], [18, 74, 2], [20, 71, 3], [24, 72, 5], [32, 69, 2], [34, 72, 2], [36, 77, 3], [40, 79, 2], [42, 77, 2], [44, 74, 3], [48, 76, 3], [52, 80, 3], [56, 83, 5]] },
        { acordes: ['Am', 'Dm', 'E7', 'Am', 'Am', 'Dm', 'E7', 'Am'], capas: 'clave campana conga bajo piano metales', pasos: ['basico', 'basico', 'basico', 'vuelta', 'basico', 'basico', 'vuelta', 'solo'], melodia: [[0, 76, 3], [3, 76, 1], [4, 72, 3], [8, 77, 3], [11, 77, 1], [12, 74, 3], [16, 76, 2], [18, 74, 2], [20, 71, 3], [24, 69, 6], [32, 76, 3], [35, 76, 1], [36, 81, 3], [40, 77, 3], [44, 74, 3], [48, 76, 2], [50, 80, 2], [52, 83, 3], [56, 81, 7]] },
      ],
    },
    {
      id: 'parque', dia: 23, cap: 24, nombre: 'La cita', lugar: 'El parque', fondo: 'parque', camila: 'camila-dulce', mateo: 'mateo',
      dicho: 'Ya no hay botas. ¡Cuidado con los tenis rojos!', bpm: 146, entrada: 2, vuelo: 1.55,
      partes: [
        { acordes: ['G', 'C', 'D7', 'G'], capas: 'clave maraca conga bajo', pasos: ['dos', 'basico', 'dos', 'basico'] },
        { acordes: ['G', 'C', 'D7', 'G', 'Em', 'C', 'D7', 'G'], capas: 'clave maraca conga bajo piano', pasos: ['basico', 'basico', 'basico', 'basico', 'basico', 'basico', 'vuelta', 'dos'], melodia: [[0, 71, 2], [2, 74, 2], [4, 79, 3], [8, 76, 2], [10, 79, 2], [12, 76, 3], [16, 74, 2], [18, 78, 2], [20, 81, 3], [24, 79, 6], [32, 76, 2], [34, 79, 2], [36, 83, 3], [40, 81, 2], [42, 79, 2], [44, 76, 3], [48, 74, 2], [50, 78, 2], [52, 74, 3], [56, 79, 6]] },
        { acordes: ['C', 'D7', 'G', 'Em', 'C', 'D7', 'G', 'G'], capas: 'clave campana conga bajo piano metales', pasos: ['basico', 'rapido', 'basico', 'rapido', 'basico', 'rapido', 'vuelta', 'solo'], melodia: [[0, 84, 3], [4, 83, 2], [6, 79, 2], [8, 81, 3], [12, 78, 3], [16, 79, 3], [20, 74, 3], [24, 76, 5], [32, 84, 3], [36, 83, 2], [38, 79, 2], [40, 81, 3], [44, 86, 3], [48, 83, 8]] },
        { acordes: ['G', 'C', 'D7', 'G', 'Em', 'C', 'D7', 'G'], capas: 'clave campana maraca conga bajo piano metales', pasos: ['basico', 'sincopa', 'basico', 'sincopa', 'rapido', 'basico', 'rapido', 'solo'], melodia: [[0, 71, 1], [1, 74, 1], [2, 79, 2], [5, 79, 2], [8, 76, 1], [9, 79, 1], [10, 84, 2], [13, 83, 2], [16, 81, 2], [18, 78, 2], [20, 74, 3], [24, 79, 6], [32, 83, 2], [35, 83, 2], [38, 79, 2], [40, 84, 2], [43, 84, 2], [46, 79, 2], [48, 81, 2], [50, 83, 2], [52, 86, 3], [56, 91, 7]] },
      ],
    },
    {
      id: 'boda', dia: 30, cap: 31, nombre: 'La boda', lugar: 'La pista', fondo: 'boda', camila: 'camila-boda', mateo: 'mateo-boda',
      dicho: 'Todos los invitados están mirando. Respira… y baila.', bpm: 168, entrada: 2, vuelo: 1.35,
      partes: [
        { acordes: ['Dm', 'Gm', 'A7', 'Dm'], capas: 'clave maraca conga bajo piano', pasos: ['basico', 'basico', 'basico', 'basico'] },
        { acordes: ['Dm', 'Gm', 'A7', 'Dm', 'Bb', 'C', 'F', 'A7'], capas: 'clave campana conga bajo piano', pasos: ['basico', 'rapido', 'basico', 'rapido', 'basico', 'basico', 'cha', 'vuelta'], melodia: [[0, 74, 2], [2, 77, 2], [4, 81, 3], [8, 79, 2], [10, 77, 2], [12, 74, 3], [16, 76, 2], [18, 79, 2], [20, 82, 3], [24, 81, 6], [32, 82, 3], [36, 77, 3], [40, 79, 3], [44, 76, 3], [48, 77, 2], [50, 81, 2], [52, 84, 3], [56, 85, 6]] },
        { acordes: ['Dm', 'Gm', 'A7', 'Dm', 'Dm', 'Gm', 'A7', 'Dm'], capas: 'clave campana maraca conga bajo piano metales', pasos: ['sincopa', 'basico', 'sincopa', 'cha', 'sincopa', 'basico', 'cha', 'solo'], melodia: [[0, 86, 3], [3, 86, 1], [4, 81, 3], [8, 82, 3], [11, 82, 1], [12, 79, 3], [16, 81, 2], [18, 79, 2], [20, 76, 3], [24, 74, 6], [32, 86, 3], [35, 86, 1], [36, 89, 3], [40, 87, 2], [42, 86, 2], [44, 82, 3], [48, 85, 2], [50, 81, 2], [52, 76, 3], [56, 74, 7]] },
        { acordes: ['Bb', 'C', 'F', 'A7', 'Bb', 'C', 'Dm', 'Dm'], capas: 'clave maraca conga bajo piano', pasos: ['basico', 'cha', 'basico', 'cha', 'rapido', 'rapido', 'vuelta', 'solo'], melodia: [[0, 82, 4], [4, 86, 3], [8, 84, 4], [12, 88, 3], [16, 89, 6], [24, 85, 3], [28, 88, 3], [32, 86, 4], [36, 82, 3], [40, 84, 4], [44, 79, 3], [48, 81, 8]] },
        { acordes: ['Dm', 'Gm', 'A7', 'Dm', 'Dm', 'Gm', 'A7', 'Dm'], capas: 'clave campana maraca conga bajo piano metales', pasos: ['cha', 'rapido', 'cha', 'vuelta', 'cha', 'cha', 'vuelta', 'solo'], melodia: [[0, 86, 2], [2, 89, 2], [4, 93, 3], [8, 91, 2], [10, 87, 2], [12, 86, 3], [16, 88, 2], [18, 85, 2], [20, 81, 3], [24, 86, 6], [32, 86, 2], [34, 89, 2], [36, 93, 3], [40, 94, 2], [42, 91, 2], [44, 87, 3], [48, 88, 2], [50, 91, 2], [52, 93, 3], [56, 98, 7]] },
      ],
    },
  ];

  const PERFECTO = 0.075, BIEN = 0.155, LEJOS = 0.26;
  const TOPE = 10; // "diez veces por canción": con diez pisotones Mateo se va por hielo

  // Los pasos de una canción: [{ t (segundos desde que empieza), lado: 'izq' | 'der' | 'vuelta', cuenta: 1…8 }]
  function armarPasos(cancion) {
    const c8 = 30 / cancion.bpm;
    const pasos = [];
    let compas = cancion.entrada, lado = 0;
    for (const parte of cancion.partes) {
      parte.acordes.forEach((_, i) => {
        const dibujo = P[parte.pasos[i] || 'basico'];
        for (let k = 0; k < 8; k++) {
          if (dibujo[k] === '.') continue;
          const cuenta = (compas % 2 ? 5 : 1) + Math.floor(k / 2);
          pasos.push({ t: (compas * 8 + k) * c8, lado: dibujo[k] === 'V' ? 'vuelta' : lado++ % 2 ? 'der' : 'izq', cuenta });
        }
        compas++;
      });
    }
    return pasos;
  }

  // ¿Qué paso toca este golpe? Busca el más cercano de ese lado (la vuelta acepta cualquier lado).
  function juzgar(pasos, t, lado) {
    let mejor = null, dist = LEJOS;
    for (const p of pasos) {
      if (p.hecho) continue;
      if (p.t - t > LEJOS) break;
      if (p.lado !== 'vuelta' && p.lado !== lado) continue;
      const d = Math.abs(p.t - t);
      if (d < dist) { dist = d; mejor = p; }
    }
    if (!mejor || dist > BIEN) return null; // sin paso cerca: no se castiga
    return { paso: mejor, tipo: dist <= PERFECTO ? 'perfecto' : 'bien' };
  }
  const estrellasPor = (pisotones) => (pisotones === 0 ? 3 : pisotones <= 3 ? 2 : 1);
  const puntosDe = (tipo, racha) => (tipo === 'perfecto' ? 100 : 60) * (1 + Math.min(4, Math.floor(racha / 10)) * 0.5);

  const api = { P, CANCIONES, PERFECTO, BIEN, LEJOS, TOPE, armarPasos, juzgar, estrellasPor, puntosDe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.LogicaPisotones = api;
})(globalThis);
