// [Majo · T16 · Validaciones de artículos sin base de datos (RF02)]
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

const ARTICULO = {
  titulo: 'Equipo sin navegación',
  problema: 'No carga páginas',
  sintomas: 'Icono de advertencia',
  causa: 'DHCP vencido',
  solucion: 'Renovar la dirección',
};

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/articulos`;
});

after(() => new Promise((resolve) => server.close(resolve)));

async function exigirRechazo(ruta, campo, { metodo = 'GET', cuerpo } = {}) {
  const res = await fetch(`${baseUrl}${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  const json = await res.json();
  assert.equal(res.status, 400);
  assert.equal(json.error.code, 'VALIDATION_ERROR');
  assert.ok(
    json.error.details.some((detalle) => detalle.field === campo),
    `se esperaba un error en ${campo}`,
  );
}

describe('RF02: validaciones de artículos', () => {
  for (const campo of ['titulo', 'problema', 'sintomas', 'causa', 'solucion']) {
    it(`POST rechaza ${campo} con solo espacios`, () =>
      exigirRechazo('', campo, { metodo: 'POST', cuerpo: { ...ARTICULO, [campo]: '   ' } }));
  }

  it('POST rechaza un estado que no existe', () =>
    exigirRechazo('', 'estado', { metodo: 'POST', cuerpo: { ...ARTICULO, estado: 'Publicado' } }));

  it('POST rechaza verificado como texto', () =>
    exigirRechazo('', 'verificado', {
      metodo: 'POST',
      cuerpo: { ...ARTICULO, verificado: 'false' },
    }));

  it('PUT rechaza un cuerpo incompleto', () =>
    exigirRechazo('/1', 'problema', { metodo: 'PUT', cuerpo: { titulo: ARTICULO.titulo } }));

  it('GET rechaza filtros inválidos', async () => {
    await exigirRechazo('?estado=Otro', 'estado');
    await exigirRechazo('?verificado=si', 'verificado');
    await exigirRechazo('?categoria_id=abc', 'categoria_id');
  });

  it('GET rechaza un identificador que no es entero', () => exigirRechazo('/abc', 'id'));
});
