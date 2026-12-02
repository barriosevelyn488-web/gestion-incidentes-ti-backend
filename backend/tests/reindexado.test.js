// [Majo · Asistente · El reindexado por lotes respeta el límite de embeddings]
import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../src/config/config.js';
import { AsistenciaService } from '../src/services/asistencia.service.js';

const original = { ...config.rag };

beforeEach(() => {
  config.rag.loteReindexado = 3;
  config.rag.pausaReindexadoMs = 0;
});
afterEach(() => Object.assign(config.rag, original));

function armar({ erroresPorLote = [] } = {}) {
  const lotes = [];
  let marcados = 0;
  const articulos = Array.from({ length: 7 }, (_, i) => ({ id: i + 1 }));
  const consultaModel = {
    listarArticulosParaReindexar: async () => articulos,
    marcarActivosComoIndexados: async () => {
      marcados += 1;
    },
  };
  const n8nClient = {
    syncArticulos: async (lote) => {
      lotes.push(lote.map((a) => a.id));
      return { ok: true, indexados: lote.length, eliminados: 0, errores: erroresPorLote[lotes.length - 1] ?? [] };
    },
  };
  return { lotes, marcados: () => marcados, servicio: new AsistenciaService(null, consultaModel, null, n8nClient) };
}

describe('AsistenciaService.reindexarConocimiento por lotes', () => {
  it('envía los artículos en lotes y suma los resultados', async () => {
    const { servicio, lotes, marcados } = armar();
    const resultado = await servicio.reindexarConocimiento();
    assert.deepEqual(lotes, [[1, 2, 3], [4, 5, 6], [7]]);
    assert.equal(resultado.indexados, 7);
    assert.deepEqual(resultado.errores, []);
    assert.equal(marcados(), 1);
  });

  it('con errores no marca los artículos como indexados, para poder reintentar', async () => {
    const { servicio, marcados } = armar({ erroresPorLote: [[], ['artículo 5 (embedding): límite de peticiones'], []] });
    const resultado = await servicio.reindexarConocimiento();
    assert.equal(resultado.indexados, 7);
    assert.equal(resultado.errores.length, 1);
    assert.equal(marcados(), 0);
  });

  it('hace una pausa entre lotes cuando está configurada', async () => {
    config.rag.pausaReindexadoMs = 5;
    const { servicio } = armar();
    const pausas = [];
    servicio.pausar = async (ms) => pausas.push(ms);
    await servicio.reindexarConocimiento();
    assert.deepEqual(pausas, [5, 5]);
  });
});
