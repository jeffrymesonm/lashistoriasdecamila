const test = require('node:test');
const assert = require('node:assert/strict');
const { enlaceSalida, compartirImagen } = require('../../compartir.js');

test('enlaceSalida agrega utm_source conservando la consulta y el hash', () => {
  assert.equal(enlaceSalida('https://x.com/a?b=1#h'), 'https://x.com/a?b=1&utm_source=juego#h');
  assert.equal(enlaceSalida('https://x.com/a'), 'https://x.com/a?utm_source=juego');
  assert.equal(enlaceSalida('https://x.com/a#h'), 'https://x.com/a?utm_source=juego#h');
});

test('enlaceSalida funciona con rutas relativas y con otro utm', () => {
  assert.equal(enlaceSalida('../capitulos/leer.html'), '../capitulos/leer.html?utm_source=juego');
  assert.equal(enlaceSalida('https://x.com/a', 'otro'), 'https://x.com/a?utm_source=otro');
});

test('enlaceSalida no repite un utm_source que ya trae el enlace', () => {
  assert.equal(enlaceSalida('https://x.com/?utm_source=ig'), 'https://x.com/?utm_source=ig');
});

const imagen = () => new Blob(['png'], { type: 'image/png' });
const docFalso = () => {
  const descargas = [];
  return { descargas, createElement: () => { const a = { click() { descargas.push({ href: a.href, nombre: a.download }); } }; return a; } };
};

test('compartirImagen usa el menú de compartir cuando el navegador puede con archivos', async () => {
  const llamadas = [];
  const nav = { canShare: () => true, share: async (d) => { llamadas.push(d); } };
  const doc = docFalso();
  assert.equal(await compartirImagen(imagen(), { nav, doc }), 'compartido');
  assert.equal(llamadas.length, 1);
  assert.equal(llamadas[0].files.length, 1);
  assert.equal(llamadas[0].files[0].type, 'image/png');
  assert.equal(doc.descargas.length, 0);
});

test('compartirImagen: si la persona cancela (AbortError) no descarga ni lanza error', async () => {
  const nav = { canShare: () => true, share: async () => { throw Object.assign(new Error('cancelado'), { name: 'AbortError' }); } };
  const doc = docFalso();
  assert.equal(await compartirImagen(imagen(), { nav, doc }), 'cancelado');
  assert.equal(doc.descargas.length, 0);
});

test('compartirImagen descarga la imagen si el navegador no tiene share', async () => {
  const doc = docFalso();
  assert.equal(await compartirImagen(imagen(), { nav: {}, doc }), 'descargado');
  assert.equal(doc.descargas.length, 1);
  assert.equal(doc.descargas[0].nombre, 'glow-up-camila.png');
  assert.match(doc.descargas[0].href, /^blob:/);
});

test('compartirImagen descarga si canShare no acepta archivos o si share falla con otro error', async () => {
  const doc = docFalso();
  const sinArchivos = { canShare: () => false, share: async () => { throw new Error('no debía llamarse'); } };
  assert.equal(await compartirImagen(imagen(), { nav: sinArchivos, doc }), 'descargado');
  const falla = { canShare: () => true, share: async () => { throw new Error('boom'); } };
  assert.equal(await compartirImagen(imagen(), { nav: falla, doc }), 'descargado');
  assert.equal(doc.descargas.length, 2);
});

test('rotuloGlow: GLOW-UP, GLOW-DOWN o TAL CUAL según el lado de la barra', () => {
  const { rotuloGlow } = require('../../compartir.js');
  assert.equal(rotuloGlow(80), '¡GLOW-UP 80%!');
  assert.equal(rotuloGlow(-60), '¡GLOW-DOWN 60%!');
  assert.equal(rotuloGlow(0), '¡TAL CUAL!');
  assert.equal(rotuloGlow(null), '¡GLOW-UP!');
});

test('textoCompartir nombra al personaje y el lado de la barra', () => {
  const { textoCompartir } = require('../../compartir.js');
  assert.equal(textoCompartir('Camila', 20), '¡Mira el glow-up que le hice a Camila!');
  assert.equal(textoCompartir('Valeria', -40), '¡Mira el glow-down que le hice a Valeria!');
  assert.equal(textoCompartir('Mateo', 0), '¡Mira cómo quedó Mateo!');
});

test('nombreArchivoLook: glow-up, glow-down o look, con el id del personaje', () => {
  const { nombreArchivoLook } = require('../../compartir.js');
  assert.equal(nombreArchivoLook('camila', 40), 'glow-up-camila.png');
  assert.equal(nombreArchivoLook('valeria', -20), 'glow-down-valeria.png');
  assert.equal(nombreArchivoLook('senor-fideos', 0), 'look-senor-fideos.png');
});

test('descargarImagen siempre descarga, con el nombre pedido', () => {
  const { descargarImagen } = require('../../compartir.js');
  const doc = docFalso();
  descargarImagen(imagen(), { doc, nombreArchivo: 'glow-down-valeria.png' });
  assert.equal(doc.descargas.length, 1);
  assert.equal(doc.descargas[0].nombre, 'glow-down-valeria.png');
  assert.match(doc.descargas[0].href, /^blob:/);
});

test('compartirImagen usa el título, el texto y el nombre de archivo que se le pasan', async () => {
  const llamadas = [];
  const nav = { canShare: () => true, share: async (d) => { llamadas.push(d); } };
  await compartirImagen(imagen(), { nav, doc: docFalso(), titulo: 'Glow-down de Valeria', texto: '¡Mira!', nombreArchivo: 'glow-down-valeria.png' });
  assert.equal(llamadas[0].title, 'Glow-down de Valeria');
  assert.equal(llamadas[0].text, '¡Mira!');
  assert.equal(llamadas[0].files[0].name, 'glow-down-valeria.png');
});

test('enlacesRedes arma los enlaces de WhatsApp, Facebook y X con el texto y la dirección', () => {
  const { enlacesRedes } = require('../../compartir.js');
  const r = enlacesRedes('https://lashistoriasdecamila.com/juego/', '¡Mira el glow-up que le hice a Camila!');
  assert.equal(r.whatsapp, 'https://wa.me/?text=' + encodeURIComponent('¡Mira el glow-up que le hice a Camila! https://lashistoriasdecamila.com/juego/'));
  assert.equal(r.facebook, 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent('https://lashistoriasdecamila.com/juego/'));
  assert.equal(r.x, 'https://twitter.com/intent/tweet?text=' + encodeURIComponent('¡Mira el glow-up que le hice a Camila!') + '&url=' + encodeURIComponent('https://lashistoriasdecamila.com/juego/'));
});
