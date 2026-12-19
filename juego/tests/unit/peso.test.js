const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '../..');
const LIMITE_BYTES = Number(process.env.LIMITE_PESO_BYTES) || 250 * 1024;
const LIMITE_PERSONAJE = Number(process.env.LIMITE_PESO_PERSONAJE) || 120 * 1024;

const kb = (b) => `${(b / 1024).toFixed(1)} KB`;
const peso = (archivos) => archivos.reduce((t, f) => t + fs.statSync(path.join(RAIZ, f)).size, 0);

// La carga inicial: la página, los estilos y los .js de la raíz y de piezas/ (sin tests/, capturas/, herramientas/ ni personajes/).
function cargaInicial() {
  const lista = ['index.html', 'estilos.css'];
  for (const carpeta of ['.', 'piezas']) {
    for (const nombre of fs.readdirSync(path.join(RAIZ, carpeta))) {
      if (nombre.endsWith('.js')) lista.push(path.join(carpeta, nombre));
    }
  }
  return lista;
}

test('la carga inicial pesa menos de 250 KB', () => {
  const archivos = cargaInicial();
  assert.ok(archivos.length >= 15, `se esperaban al menos 15 archivos y hay ${archivos.length}: si renombraste carpetas, actualiza este test`);
  const detalle = archivos.map((f) => [f, fs.statSync(path.join(RAIZ, f)).size]);
  const suma = peso(archivos);
  const mayores = [...detalle].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, b]) => `${f} ${kb(b)}`).join(', ');
  assert.ok(suma < LIMITE_BYTES, `pesan ${kb(suma)} (límite ${kb(LIMITE_BYTES)}). Los más grandes: ${mayores}`);
});

test('cada personaje (su carpeta personajes/<id>/) pesa menos de 120 KB', () => {
  const dir = path.join(RAIZ, 'personajes');
  if (!fs.existsSync(dir)) return;
  for (const id of fs.readdirSync(dir)) {
    const archivos = fs.readdirSync(path.join(dir, id)).filter((f) => f.endsWith('.js')).map((f) => path.join('personajes', id, f));
    const suma = peso(archivos);
    assert.ok(suma < LIMITE_PERSONAJE, `${id}: ${kb(suma)} (límite ${kb(LIMITE_PERSONAJE)})`);
  }
});
