const test = require('node:test');
const assert = require('node:assert/strict');
const { crearAnuncios } = require('../../anuncios.js');

const CONFIG = { ANUNCIOS_SIMULADOS: false, ANUNCIO_TIMEOUT_MS: 8000, ANUNCIO_MAX_MS: 90000, ANUNCIO_ESPERA_LISTO_MS: 1500 };
const SIMULADOS = { ...CONFIG, ANUNCIOS_SIMULADOS: true };

// adBreak falso: registra los parámetros y deja que cada prueba decida qué callbacks llama.
// `listo: false` simula Google bloqueado: adConfig nunca avisa con onReady.
function googleFalso(comportamiento = () => {}, { listo = true } = {}) {
  const llamadas = [];
  const configs = [];
  return {
    llamadas,
    configs,
    adConfig: (p) => { configs.push(p); if (listo && p.onReady) p.onReady(); },
    adBreak: (p) => { llamadas.push(p); comportamiento(p); },
  };
}
const luego = (fn) => setImmediate(fn);

test('sin Google ni anuncios simulados el inicio y el final se saltan en silencio y el premio es "sin-anuncio"', async () => {
  let simulados = 0;
  const a = crearAnuncios({ config: CONFIG, google: null, mostrarSimulado: async () => { simulados++; return 'visto'; } });
  await a.mostrarInicio();
  await a.mostrarFin();
  assert.equal(await a.pedirPremio(), 'sin-anuncio');
  assert.equal(simulados, 0);
});

test('con anuncios simulados el inicio, el final y el premio llaman al anuncio de mentira', async () => {
  const tipos = [];
  let respuesta = 'visto';
  const a = crearAnuncios({ config: SIMULADOS, mostrarSimulado: async (tipo) => { tipos.push(tipo); return respuesta; } });
  await a.mostrarInicio();
  await a.mostrarFin();
  assert.equal(await a.pedirPremio(), 'premio');
  respuesta = 'cerrado';
  assert.equal(await a.pedirPremio(), 'cancelado');
  assert.deepEqual(tipos, ['inicio', 'fin', 'premio', 'premio']);
});

test('con Google, el inicio pide un adBreak "start" y termina cuando llega adBreakDone', async () => {
  const g = googleFalso((p) => luego(p.adBreakDone));
  const a = crearAnuncios({ config: CONFIG, google: g });
  await a.mostrarInicio();
  assert.equal(g.llamadas.length, 1);
  assert.equal(g.llamadas[0].type, 'start');
  assert.equal(g.llamadas[0].name, 'inicio-juego');
});

test('con Google, el final pide un adBreak "next"', async () => {
  const g = googleFalso((p) => luego(p.adBreakDone));
  await crearAnuncios({ config: CONFIG, google: g }).mostrarFin();
  assert.equal(g.llamadas[0].type, 'next');
  assert.equal(g.llamadas[0].name, 'look-terminado');
});

test('con Google, el premio da "premio" si se vio el anuncio completo', async () => {
  const g = googleFalso((p) => p.beforeReward(() => luego(() => { p.adViewed(); p.adBreakDone(); })));
  assert.equal(await crearAnuncios({ config: CONFIG, google: g }).pedirPremio(), 'premio');
  assert.equal(g.llamadas[0].type, 'reward');
  assert.equal(g.llamadas[0].name, 'pieza-especial');
});

test('con Google, el premio da "cancelado" si cierran el anuncio antes de tiempo', async () => {
  const g = googleFalso((p) => p.beforeReward(() => luego(() => { p.adDismissed(); p.adBreakDone(); })));
  assert.equal(await crearAnuncios({ config: CONFIG, google: g }).pedirPremio(), 'cancelado');
});

test('con Google, el premio da "sin-anuncio" si no había anuncio para mostrar (adBreakDone sin beforeReward)', async () => {
  const g = googleFalso((p) => luego(p.adBreakDone));
  assert.equal(await crearAnuncios({ config: CONFIG, google: g }).pedirPremio(), 'sin-anuncio');
});

test('Google tiene prioridad sobre los anuncios simulados', async () => {
  let simulados = 0;
  const g = googleFalso((p) => luego(p.adBreakDone));
  await crearAnuncios({ config: SIMULADOS, google: g, mostrarSimulado: async () => { simulados++; return 'visto'; } }).mostrarInicio();
  assert.equal(g.llamadas.length, 1);
  assert.equal(simulados, 0);
});

test('al crearse con Google se llama adConfig una sola vez', () => {
  const g = googleFalso();
  crearAnuncios({ config: CONFIG, google: g });
  assert.equal(g.configs.length, 1);
  assert.equal(g.configs[0].sound, 'off');
  assert.equal(g.configs[0].preloadAdBreaks, 'on');
  assert.equal(typeof g.configs[0].onReady, 'function');
});

// (Review Focus 2) un anuncio que nunca termina no congela el juego
test('si adBreakDone nunca llega, el inicio y el final siguen pasados ANUNCIO_TIMEOUT_MS y el premio da "sin-anuncio"', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const g = googleFalso(); // nunca llama adBreakDone
  const a = crearAnuncios({ config: CONFIG, google: g });
  const inicio = a.mostrarInicio();
  const premio = a.pedirPremio();
  t.mock.timers.tick(CONFIG.ANUNCIO_TIMEOUT_MS - 1);
  let resuelto = false;
  inicio.then(() => { resuelto = true; });
  await Promise.resolve();
  assert.equal(resuelto, false, 'no debe resolver antes del tiempo límite');
  t.mock.timers.tick(1);
  await inicio;
  assert.equal(await premio, 'sin-anuncio');
});

test('si llegan callbacks tarde, después del tiempo límite, se ignoran sin error', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const g = googleFalso();
  const a = crearAnuncios({ config: CONFIG, google: g });
  const premio = a.pedirPremio();
  t.mock.timers.tick(CONFIG.ANUNCIO_TIMEOUT_MS);
  assert.equal(await premio, 'sin-anuncio');
  assert.doesNotThrow(() => { g.llamadas[0].adViewed(); g.llamadas[0].adBreakDone(); });
});

test('si adBreak lanza un error al llamarse, el juego sigue sin anuncio', async () => {
  const g = { adConfig(p) { p.onReady(); }, adBreak() { throw new Error('bloqueado'); } };
  const a = crearAnuncios({ config: CONFIG, google: g });
  await a.mostrarInicio();
  await a.mostrarFin();
  assert.equal(await a.pedirPremio(), 'sin-anuncio');
});

test('si el anuncio de mentira falla, el juego sigue', async () => {
  const a = crearAnuncios({ config: SIMULADOS, mostrarSimulado: async () => { throw new Error('boom'); } });
  await a.mostrarInicio();
  assert.equal(await a.pedirPremio(), 'sin-anuncio');
});

// (Review Focus 3) doble toque con un anuncio pendiente
test('dos llamadas seguidas con el anuncio pendiente devuelven la misma promesa y piden un solo anuncio', async () => {
  const g = googleFalso();
  const a = crearAnuncios({ config: CONFIG, google: g });
  const primera = a.mostrarInicio();
  const segunda = a.mostrarInicio();
  assert.equal(primera, segunda);
  assert.equal(g.llamadas.length, 1);
  g.llamadas[0].adBreakDone();
  await primera;
});

test('terminado el anuncio, una llamada nueva vuelve a pedir otro', async () => {
  const g = googleFalso((p) => luego(p.adBreakDone));
  const a = crearAnuncios({ config: CONFIG, google: g });
  await a.mostrarFin();
  await a.mostrarFin();
  assert.equal(g.llamadas.length, 2);
});

test('si Google responde de inmediato (síncrono) tampoco queda una promesa vieja guardada', async () => {
  const g = googleFalso((p) => p.adBreakDone());
  const a = crearAnuncios({ config: CONFIG, google: g });
  await a.mostrarInicio();
  await a.mostrarInicio();
  assert.equal(g.llamadas.length, 2);
});

// ───────── revisión final: el tiempo límite no debe cortar un anuncio que ya está en pantalla ─────────
test('premio: un anuncio que ya empezó no se corta a los 8 s; si lo cierran a los 20 s da "cancelado"', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const g = googleFalso((p) => p.beforeReward(() => p.beforeAd()));
  const premio = crearAnuncios({ config: CONFIG, google: g }).pedirPremio();
  let resuelto = false;
  premio.then(() => { resuelto = true; });
  t.mock.timers.tick(20000);
  await Promise.resolve();
  assert.equal(resuelto, false, 'el anuncio sigue en pantalla a los 20 s');
  g.llamadas[0].adDismissed();
  g.llamadas[0].adBreakDone();
  assert.equal(await premio, 'cancelado');
});

test('premio: si lo ven completo después de 20 s da "premio"', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const g = googleFalso((p) => p.beforeReward(() => p.beforeAd()));
  const premio = crearAnuncios({ config: CONFIG, google: g }).pedirPremio();
  t.mock.timers.tick(20000);
  g.llamadas[0].adViewed();
  g.llamadas[0].adBreakDone();
  assert.equal(await premio, 'premio');
});

test('si un anuncio que ya empezó se cuelga, se corta a ANUNCIO_MAX_MS', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const g = googleFalso((p) => p.beforeAd());
  const inicio = crearAnuncios({ config: CONFIG, google: g }).mostrarInicio();
  let resuelto = false;
  inicio.then(() => { resuelto = true; });
  t.mock.timers.tick(CONFIG.ANUNCIO_MAX_MS - 1);
  await Promise.resolve();
  assert.equal(resuelto, false);
  t.mock.timers.tick(1);
  await inicio;
});

// ───────── revisión final: Google bloqueado no deja el botón muerto 8 s ─────────
test('Google bloqueado (onReady nunca llega): se salta pasado ANUNCIO_ESPERA_LISTO_MS sin pedir ningún anuncio', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const g = googleFalso(() => {}, { listo: false });
  const a = crearAnuncios({ config: CONFIG, google: g });
  const inicio = a.mostrarInicio();
  const fin = a.mostrarFin();
  const premio = a.pedirPremio();
  t.mock.timers.tick(CONFIG.ANUNCIO_ESPERA_LISTO_MS);
  await inicio;
  await fin;
  assert.equal(await premio, 'sin-anuncio');
  assert.equal(g.llamadas.length, 0);
});

test('si Google queda listo mientras se espera, se pide el anuncio', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const g = googleFalso((p) => p.adBreakDone(), { listo: false });
  const inicio = crearAnuncios({ config: CONFIG, google: g }).mostrarInicio();
  t.mock.timers.tick(500);
  g.configs[0].onReady();
  await inicio;
  assert.equal(g.llamadas.length, 1);
});

test('hayAnuncios dice si el juego mostrará algún anuncio (para avisarlo en la ventana de desbloqueo)', () => {
  assert.equal(crearAnuncios({ config: CONFIG }).hayAnuncios(), false);
  assert.equal(crearAnuncios({ config: SIMULADOS, mostrarSimulado: async () => 'visto' }).hayAnuncios(), true);
  assert.equal(crearAnuncios({ config: CONFIG, google: googleFalso() }).hayAnuncios(), true);
});

test('adConfig va con el sonido apagado: el juego no tiene sonido', () => {
  const configs = [];
  crearAnuncios({ config: { ANUNCIO_TIMEOUT_MS: 8000, ANUNCIO_MAX_MS: 90000, ANUNCIO_ESPERA_LISTO_MS: 1500 }, google: { adConfig: (p) => configs.push(p), adBreak() {} } });
  assert.equal(configs[0].sound, 'off');
});
