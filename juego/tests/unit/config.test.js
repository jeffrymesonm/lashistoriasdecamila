const test = require('node:test');
const assert = require('node:assert/strict');
const { crearConfig } = require('../../config.js');

const ubic = (protocol, hostname, search) => ({ protocol, hostname, search });

test('con file: y ?anuncios-simulados se activan los anuncios simulados', () => {
  assert.equal(crearConfig(ubic('file:', '', '?anuncios-simulados')).ANUNCIOS_SIMULADOS, true);
});

test('en localhost con ?anuncios-simulados se activan los anuncios simulados', () => {
  assert.equal(crearConfig(ubic('http:', 'localhost', '?anuncios-simulados')).ANUNCIOS_SIMULADOS, true);
  assert.equal(crearConfig(ubic('http:', '127.0.0.1', '?anuncios-simulados')).ANUNCIOS_SIMULADOS, true);
});

test('en un dominio real el parámetro no activa los anuncios simulados', () => {
  assert.equal(crearConfig(ubic('https:', 'camila.example', '?anuncios-simulados')).ANUNCIOS_SIMULADOS, false);
});

test('sin parámetro los anuncios simulados están apagados', () => {
  assert.equal(crearConfig(ubic('file:', '', '')).ANUNCIOS_SIMULADOS, false);
});

test('valores por defecto de la spec', () => {
  const c = crearConfig(ubic('https:', 'camila.example', ''));
  assert.equal(c.INSTAGRAM_URL, 'https://instagram.com/camiglowup1');
  assert.equal(c.ANUNCIO_TIMEOUT_MS, 8000);
  assert.equal(c.ANUNCIO_SIMULADO_MS, 3000);
  assert.equal(c.GOOGLE.noDirigidoANinos, true);
});

const ubicWeb = (protocol, host, pathname) => ({ protocol, hostname: host.split(':')[0], host, pathname, search: '' });

test('en un sitio real, SITIO_URL sale de la dirección de la página (la imagen para compartir no lleva ejemplo.com)', () => {
  assert.equal(crearConfig(ubicWeb('https:', 'camila.example', '/juego/index.html')).SITIO_URL, 'https://camila.example/juego/');
  assert.equal(crearConfig(ubicWeb('https:', 'camila.example', '/juego/')).SITIO_URL, 'https://camila.example/juego/');
  assert.equal(crearConfig(ubicWeb('http:', 'localhost:8080', '/')).SITIO_URL, 'http://localhost:8080/');
  assert.equal(crearConfig({ protocol: 'https:', hostname: 'camila.example', search: '' }).SITIO_URL, 'https://camila.example/');
});

test('abierto como archivo, SITIO_URL se queda con la dirección provisional', () => {
  assert.equal(crearConfig(ubic('file:', '', '')).SITIO_URL, 'https://ejemplo.com/juego/');
});

test('hay tiempos para anuncios que ya empezaron y para esperar a Google', () => {
  const c = crearConfig(ubic('https:', 'camila.example', ''));
  assert.equal(c.ANUNCIO_MAX_MS, 90000);
  assert.equal(c.ANUNCIO_ESPERA_LISTO_MS, 1500);
});
