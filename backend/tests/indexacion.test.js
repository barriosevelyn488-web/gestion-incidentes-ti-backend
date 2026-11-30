// [Majo · T19 · Sincronización de artículos con n8n, sin red ni base de datos]
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Articulo } from '../src/entities/Articulo.js';
import { IndexacionService } from '../src/services/indexacion.service.js';

const FILA = {
  id: 7,
  titulo: 'Equipo sin navegación',
  problema: 'p',
  sintomas: 's',
  causa: 'c',
  solucion: 'x',
  categoria_id: 3,
  categoria_nombre: 'Conectividad',
  estado: 'Activo',
  verificado: 1,
  indexado_en: null,
};
const articulo = (cambios = {}) => new Articulo({ ...FILA, ...cambios });
const ACTIVO = articulo();
const INACTIVO = articulo({ estado: 'Inactivo' });
const BORRADOR = articulo({ estado: 'Borrador', verificado: 0 });

function preparar(responder = async () => ({ ok: true, errores: [] })) {
  const enviados = [];
  const marcas = [];
  const n8nClient = {
    syncArticulo: async (datos) => {
      enviados.push(datos);
      return responder(datos);
    },
  };
  const articuloModel = { guardarIndexadoEn: async (id, indexado) => marcas.push([id, indexado]) };
  const servicio = new IndexacionService(n8nClient, articuloModel);
  return {
    sincronizar: (...args) => servicio.sincronizar(...args),
    enviados,
    marcas,
  };
}

describe('RF03: sincronización de artículos', () => {
  it('indexa un artículo activo y verificado con la forma del contrato', async () => {
    const { sincronizar, enviados, marcas } = preparar();
    assert.equal(await sincronizar(ACTIVO), 'ok');
    assert.equal(enviados[0].categoria, 'Conectividad');
    assert.ok(!('indexado_en' in enviados[0]));
    assert.deepEqual(marcas, [[7, true]]);
  });

  it('no llama a n8n por un borrador que nunca estuvo en Qdrant', async () => {
    const { sincronizar, enviados, marcas } = preparar();
    assert.equal(await sincronizar(BORRADOR), 'no_aplica');
    assert.equal(enviados.length + marcas.length, 0);
  });

  it('al desactivar envía el artículo y limpia indexado_en', async () => {
    const { sincronizar, enviados, marcas } = preparar();
    assert.equal(await sincronizar(INACTIVO, ACTIVO), 'ok');
    assert.equal(enviados[0].estado, 'Inactivo');
    assert.deepEqual(marcas, [[7, false]]);
  });

  it('reintenta la eliminación si indexado_en sigue con fecha', async () => {
    const { sincronizar, enviados } = preparar();
    const rezagado = articulo({ estado: 'Inactivo', indexado_en: '2026-11-29 10:00:00' });
    assert.equal(await sincronizar(rezagado, rezagado), 'ok');
    assert.equal(enviados.length, 1);
  });

  const fallos = {
    'n8n no responde': async () => {
      throw new Error('sin conexión');
    },
    'n8n responde ok false': async () => ({ ok: false, estado: 'Error' }),
    'n8n reporta errores': async () => ({ ok: true, errores: ['id 7'] }),
    'n8n responde sin ok': async () => ({}),
  };

  for (const [caso, enviar] of Object.entries(fallos)) {
    it(`queda pendiente y no marca cuando ${caso}`, async () => {
      const { sincronizar, marcas } = preparar(enviar);
      assert.equal(await sincronizar(ACTIVO), 'pendiente');
      assert.equal(marcas.length, 0);
    });
  }
});
