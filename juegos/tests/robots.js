// robots.js — jugadores automáticos (corren dentro de la página). Sirven para saber si un nivel se puede ganar y perder.
window.Robots = {
  // Juega un nivel del escondite. estilo: 'cuidado' mira por dónde anda Valeria; 'directo' va sin mirar; 'quieto' no se mueve.
  async escondite(i, { estilo = 'cuidado', espera = 0, tope = 180, fideo = true } = {}) {
    const J = window.__juego, L = J.L, n = L.NIVELES[i];
    await J.empezar(n);
    const E = J.E, dt = 1 / 60;
    E.intro = 0; J.mando = { x: 0, y: 0 };
    let escondidas = 0, antes = -1;
    for (let f = 0; f < espera * 60 && J.modo === 'juego'; f++) J.avanzar(dt);
    const conVista = (v, x, y) => L.ve({ ...v, alcance: v.alcance + 50 }, x, y, E.bases);
    for (let f = 0; E.t < tope && J.modo === 'juego'; f++) {
      if (f % 5 === 0) {
        const c = E.cam, v = E.v, t = E.tareas[E.itar];
        let m = { x: 0, y: 0 }, meta;
        if (n.final) meta = [v.x + Math.cos(v.ang) * 170, v.y + Math.sin(v.ang) * 170];
        else if (!t) meta = [n.salida, 40];
        else if (t.tipo === 'espera') meta = t.en;
        else meta = t.puntos.filter((_, k) => !t.hechos.has(k)).sort((a, b) => Math.hypot(a[0] - c.x, a[1] - c.y) - Math.hypot(b[0] - c.x, b[1] - c.y))[0];
        const hacia = (x, y) => { const d = Math.hypot(x - c.x, y - c.y) || 1; return { x: (x - c.x) / d, y: (y - c.y) / d }; };
        if (estilo === 'quieto') m = { x: 0, y: 0 };
        else if (c.dentro >= 0) { // escondida: sale cuando Valeria no mira hacia acá y no está cerca
          const cerca = Math.hypot(v.x - c.x, v.y - c.y) < 190, vista = conVista(v, c.x, c.y + 60) || conVista(v, c.x, c.y - 60);
          if (c.delatada || (!cerca && !vista && (v.estado === 'ronda' || v.estado === 'pausa' || v.estado === 'distraida'))) m = hacia(...meta); 
        } else if (t && t.tipo === 'espera' && Math.hypot(meta[0] - c.x, meta[1] - c.y) < 30 && !(estilo === 'cuidado' && E.visto)) m = t.tapa ? hacia(meta[0], meta[1] - 70) : { x: 0, y: 0 };
        else {
          const costo = estilo === 'cuidado' && !n.final ? (x, y) => (v.estado !== 'distraida' && conVista(v, x, y) ? 14 : 0) + Math.max(0, 9 - Math.hypot(x - v.x, y - v.y) / 22) : null;
          let destino = meta;
          if (estilo === 'cuidado' && !n.final) {
            if (E.visto && fideo && E.barra > 45 && E.fideos) J.usarFideo();
            const peligro = E.visto || conVista(v, c.x, c.y) || (Math.hypot(v.x - c.x, v.y - c.y) < 200 && v.estado !== 'distraida') || (v.estado !== 'distraida' && conVista(v, ...meta) && Math.hypot(meta[0] - c.x, meta[1] - c.y) < 150);
            if (peligro && !E.visto) { // al mueble más cercano que ella no esté mirando
              const muebles = E.bases.map((b, k) => ({ k, x: b.x + b.w / 2, y: b.y + b.h / 2 })).filter((q) => L.MUEBLES[n.muebles[q.k][0]].esconde).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
              const q = muebles[0];
              if (q && Math.hypot(q.x - c.x, q.y - c.y) < 170) { const b = E.bases[q.k]; const px = Math.max(b.x + 8, Math.min(c.x, b.x + b.w - 8)), py = Math.max(b.y + 8, Math.min(c.y, b.y + b.h - 8)); m = hacia(px, py); destino = null; }
            }
          }
          if (destino) { const r = L.camino(E.mapa, c.x, c.y, destino[0], destino[1], costo); const p = r[Math.min(1, r.length - 1)] || destino; m = Math.hypot(destino[0] - c.x, destino[1] - c.y) < 40 ? hacia(...destino) : hacia(...p); }
        }
        J.mando = m;
      }
      J.avanzar(dt);
      if (E.cam.dentro >= 0 && antes < 0) escondidas++;
      antes = E.cam.dentro;
    }
    for (let f = 0; J.modo === 'cierre' && f < 600; f++) J.avanzar(dt);
    J.mando = null;
    return { nivel: n.id, estilo, gano: E.n.final ? E.barra >= 100 : J.modo === 'fin' && E.barra < 100, tiempo: Math.round(E.t), maximo: Math.round(E.maximo), barra: Math.round(E.barra), escondidas, fideos: E.fideos, modo: J.modo, tarea: E.itar, manchas: E.manchas.length };
  },
  // Fideo: 'quieto' no se mueve; 'esquiva' sigue las hileras y se quita de la pintura (sin moverse más rápido que un dedo).
  async fideo({ estilo = 'esquiva', tope = 150, seguir = false } = {}) {
    const J = window.__juego, L = J.L, dt = 1 / 60;
    if (!seguir) await J.empezar();
    const E = J.E, X = [60, 135, 210, 285, 360, 435, 510, 585, 660], Y = [220, 320, 420, 520, 620, 720];
    while (J.modo === 'juego' && E.t < tope) {
      if (estilo === 'esquiva') {
        const f = E.f, riesgo = (x, y) => { let r = 0; for (const g of E.gotas) for (let t = 0; t < 0.7; t += 0.1) { const d = Math.hypot(g.x + g.vx * t - x, g.y + g.vy * t + 0.5 * L.GRAVEDAD * t * t - y); if (d < 95) r += (95 - d) / (t + 0.2); } return r; };
        let mejor = null, valor = 1e9;
        for (const x of X) for (const y of Y) { const cosa = Math.min(400, ...E.cosas.map((c) => Math.hypot(c.x - x, c.y - y))); const v = riesgo(x, y) * 6 + riesgo((x + f.x) / 2, (y + f.y) / 2) * 3 + cosa * 0.6 + Math.hypot(x - f.x, y - f.y) * 0.25 + Math.max(0, y - 560) * 0.5; if (v < valor) { valor = v; mejor = [x, y]; } }
        const dx = mejor[0] - f.x, dy = mejor[1] - f.y, d = Math.hypot(dx, dy), paso = Math.min(d, 700 * dt);
        if (d > 1) { f.x += (dx / d) * paso; f.y += (dy / d) * paso; }
      }
      J.avanzar(dt);
    }
    return { puntos: E.puntos, tiempo: Math.round(E.t), termino: J.modo === 'fin', lugar: E.lugar, robos: E.robos };
  },
  // Pisotones, con el reloj del juego (sin esperar al audio). 'perfecto' | 'humano' (se equivoca unos ms) | 'nada'
  async pisotones(i, estilo) {
    const J = window.__juego;
    await J.empezar(J.L.CANCIONES[i]);
    const E = J.E, dt = 1 / 240; E.t0 = null; Sonido.parar();
    const cuando = E.pasos.map((p) => p.t + (estilo === 'humano' ? (Math.random() + Math.random() + Math.random() - 1.5) * 0.14 : 0));
    let k = 0;
    while (J.modo === 'juego') {
      J.avanzar(dt);
      if (estilo !== 'nada') while (k < cuando.length && E.hora >= cuando[k] && J.modo === 'juego') { const p = E.pasos[k++]; J.tocar(p.lado === 'vuelta' ? 'izq' : p.lado); }
    }
    return { id: E.c.id, pasos: E.pasos.length, pisotones: E.pisotones, perfectos: E.perfectos, bienes: E.bienes, hora: Math.round(E.hora), modo: J.modo };
  },
};
