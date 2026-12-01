// [Majo · T31 · Validaciones y forma de respuesta de Ind 3, 5 y 6, sin base de datos]
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { config } from '../src/config/config.js';
import { TendenciasService } from '../src/services/tendencias.service.js';

let server;
let baseUrl;

// El servicio recibe un modelo falso: no hace falta base de datos.
const recurrente = (filas) =>
  new TendenciasService({ categoriaRecurrente: async () => filas }).categoriaRecurrente([]);

before(async () => {
  config.auth.enabled = false; // aquí se prueba la validación, no los permisos
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/analitica`;
});

after(() => new Promise((resolve) => server.close(resolve)));

async function exigirRechazo(ruta, campo) {
  const res = await fetch(`${baseUrl}${ruta}`);
  const json = await res.json();
  assert.equal(res.status, 400);
  assert.equal(json.error.details[0].field, campo);
}

describe('RF06: endpoints de tendencias', () => {
  it('rechaza una granularidad que no existe', () =>
    exigirRechazo('/tendencia?granularidad=mes', 'granularidad'));

  it('rechaza una granularidad repetida', () =>
    exigirRechazo('/tendencia?granularidad=dia&granularidad=semana', 'granularidad'));

  for (const ruta of ['/tendencia', '/tiempo-resolucion', '/categoria-recurrente']) {
    it(`${ruta} usa el validador común de filtros`, () =>
      exigirRechazo(`${ruta}?prioridad=Urgente`, 'prioridad'));
  }

  it('categoría recurrente: top sale de la primera fila y convierte a número', async () => {
    const fila = {
      categoria: 'Conectividad',
      total_categoria: '45',
      porcentaje_categoria: '30.00',
      problema: 'Sin acceso a internet',
      ocurrencias: '15',
      porcentaje_en_categoria: '33.33',
    };
    assert.deepEqual(await recurrente([fila]), {
      top: { categoria: 'Conectividad', total: 45, porcentaje: 30 },
      problemas: [
        {
          categoria: 'Conectividad',
          problema: 'Sin acceso a internet',
          ocurrencias: 15,
          porcentaje_en_categoria: 33.33,
        },
      ],
    });
  });

  it('categoría recurrente sin datos: top null', async () => {
    assert.deepEqual(await recurrente([]), { top: null, problemas: [] });
  });
});
