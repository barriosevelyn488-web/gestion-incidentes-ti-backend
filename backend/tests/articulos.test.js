// [Majo · T16 · Validaciones de artículos sin base de datos (RF02)]
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { config } from '../src/config/config.js';
import { ArticulosService } from '../src/services/articulos.service.js';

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
  config.auth.enabled = false; // aquí se prueba la validación, no los permisos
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

  it('GET rechaza parámetros repetidos', async () => {
    await exigirRechazo('?estado=Activo&estado=Borrador', 'estado');
    await exigirRechazo('?verificado=true&verificado=true', 'verificado');
    await exigirRechazo('?categoria_id=1&categoria_id=2', 'categoria_id');
  });

  it('PATCH y POST rechazan arreglos', async () => {
    await exigirRechazo('/1/estado', 'estado', { metodo: 'PATCH', cuerpo: { estado: [] } });
    await exigirRechazo('/1/estado', 'verificado', {
      metodo: 'PATCH',
      cuerpo: { estado: 'Activo', verificado: [] },
    });
    await exigirRechazo('', 'categoria_id', { metodo: 'POST', cuerpo: { ...ARTICULO, categoria_id: [] } });
  });
});

// El servicio recibe modelos falsos: se prueban las reglas sin base de datos ni n8n.
function servicioConArticulo(actual) {
  const guardado = {};
  const modelo = {
    buscarPorId: async () => actual,
    insertar: async (datos) => {
      Object.assign(guardado, datos);
      return 1;
    },
    actualizar: async (_id, datos) => Object.assign(guardado, datos),
  };
  const categorias = { buscarPorId: async (id) => (id === 3 ? { id } : null) };
  const indexacion = { sincronizar: async () => 'no_aplica' };
  return { servicio: new ArticulosService(modelo, categorias, indexacion), guardado };
}

describe('RF02: reglas de ArticulosService', () => {
  const activo = { id: 1, estado: 'Activo', verificado: true, categoria: { id: 3 } };

  it('editar sin estado, verificado ni categoría conserva los que tenía', async () => {
    const { servicio, guardado } = servicioConArticulo(activo);
    await servicio.editar(1, ARTICULO);
    assert.equal(guardado.estado, 'Activo');
    assert.equal(guardado.verificado, true);
    assert.equal(guardado.categoriaId, 3);
  });

  it('crear sin estado deja un borrador sin verificar', async () => {
    const { servicio, guardado } = servicioConArticulo(activo);
    await servicio.crear(ARTICULO);
    assert.equal(guardado.estado, 'Borrador');
    assert.equal(guardado.verificado, false);
    assert.equal(guardado.categoriaId, null);
  });

  it('una categoría inexistente responde 422', async () => {
    const { servicio } = servicioConArticulo(activo);
    await assert.rejects(servicio.crear({ ...ARTICULO, categoria_id: 99 }), { status: 422 });
  });
});
