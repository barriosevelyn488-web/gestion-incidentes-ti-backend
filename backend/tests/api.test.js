// Autora: Evelyn Barrios
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { AnaliticaService } from '../src/services/analitica.service.js';
import { AsistenciaService } from '../src/services/asistencia.service.js';
import { IncidentesService } from '../src/services/incidentes.service.js';
import { parseFiltros } from '../src/utils/filtros.js';

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('Infraestructura base, Swagger UI y sobre de errores', () => {
  it('GET / devuelve información básica del servicio con ok: true', async () => {
    const res = await fetch(`${baseUrl}/`);
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    assert.equal(json.data.documentacion, '/api/docs');
  });

  it('GET /api/docs sirve la interfaz interactiva de Swagger UI', async () => {
    const res = await fetch(`${baseUrl}/api/docs`);
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /SwaggerUIBundle/);
  });

  it('GET /api/docs/openapi.yaml sirve la especificación OpenAPI 3.0.3', async () => {
    const res = await fetch(`${baseUrl}/api/docs/openapi.yaml`);
    const yaml = await res.text();
    assert.equal(res.status, 200);
    assert.match(yaml, /openapi:\s*3\.0\.3/);
  });

  it('Rutas inexistentes responden 404 con sobre estándar { ok: false, error }', async () => {
    const res = await fetch(`${baseUrl}/api/ruta-que-no-existe`);
    const json = await res.json();
    assert.equal(res.status, 404);
    assert.equal(json.ok, false);
    assert.equal(json.error.code, 'NOT_FOUND');
  });

  it('JSON mal formado responde 400 VALIDATION_ERROR sin caer el proceso', async () => {
    const res = await fetch(`${baseUrl}/api/incidentes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"titulo": "incompleto"',
    });
    const json = await res.json();
    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
    assert.equal(json.error.code, 'VALIDATION_ERROR');
  });
});

describe('Validaciones de negocio sin depender de red externa (Prueba 7, RF01, RF06, RF08)', () => {
  it('Prueba 7: POST /api/incidentes rechaza descripción vacía con 400', async () => {
    const res = await fetch(`${baseUrl}/api/incidentes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo: 'Fallo de red piso 2',
        descripcion: '    ',
        categoria_id: 3,
        prioridad: 'Alta',
        usuario_id: 1,
      }),
    });
    const json = await res.json();
    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
    assert.equal(json.error.code, 'VALIDATION_ERROR');
  });

  it('Prueba 7: POST /api/incidentes/:id/asistencia bloquea pregunta/descripción vacía con 400 antes de BD y n8n', async () => {
    const res = await fetch(`${baseUrl}/api/incidentes/1/asistencia`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pregunta: '     ' }),
    });
    const json = await res.json();
    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
    assert.equal(json.error.code, 'VALIDATION_ERROR');
  });

  it('RF08: POST /api/respuestas/:id/calificacion rechaza puntuaciones fuera de 1..5 con 400', async () => {
    const res = await fetch(`${baseUrl}/api/respuestas/1/calificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ puntuacion: 9, comentario: 'Fuera de rango' }),
    });
    const json = await res.json();
    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
    assert.equal(json.error.code, 'VALIDATION_ERROR');
  });

  it('RF06: GET /api/analitica/resumen rechaza rango de fechas invertido o prioridad inválida con 400', async () => {
    const res = await fetch(
      `${baseUrl}/api/analitica/resumen?fecha_inicio=2026-11-20&fecha_fin=2026-10-01`,
    );
    const json = await res.json();
    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
    assert.equal(json.error.code, 'VALIDATION_ERROR');
  });

  it('parseFiltros devuelve exactamente los 4 parámetros posicionales para SQL', () => {
    const params = parseFiltros({
      fecha_inicio: '2026-09-01',
      categoria_id: '3',
      prioridad: 'Crítica',
    });
    assert.deepEqual(params, ['2026-09-01', null, 3, 'Crítica']);
  });
});

describe('Contratos congelados en servicios POO (CONTRATOS_API y CONTRATOS_N8N)', () => {
  it('AnaliticaService.resumen devuelve las llaves exactas de CONTRATOS_API.md', async () => {
    const servicio = new AnaliticaService({
      tasaResolucion: async () => ({
        total: 150,
        resueltos: 105,
        pendientes: 45,
        tasa_resolucion_pct: 70,
      }),
      porCategoria: async () => [
        { categoria_id: 3, categoria: 'Conectividad', frecuencia: 45, porcentaje: 30 },
      ],
      promedioHorasResolucion: async () => 32.44,
    });

    const data = await servicio.resumen({});
    assert.deepEqual(data, {
      total: 150,
      resueltos: 105,
      tasa_resolucion_pct: 70,
      promedio_horas: 32.44,
      categoria_top: {
        nombre: 'Conectividad',
        total: 45,
        porcentaje: 30,
      },
    });
  });

  it('AsistenciaService envía campos en la raíz a n8n y lee solucion_sugerida, pasos y score', async () => {
    let payloadEnviado = null;
    let guardadoEnTx = null;

    const servicio = new AsistenciaService(
      {
        buscarPorId: async () => ({
          id: 1,
          titulo: 'Sin acceso a internet en piso 2',
          descripcion: 'El Wi-Fi conecta pero no navega',
        }),
      },
      {
        crearPendiente: async () => 31,
        actualizarEstado: async () => {},
        buscarArticulosValidos: async () => [{ id: 11, titulo: 'Wi-Fi conectado sin navegación' }],
        obtenerPorId: async (id) => ({ consulta_id: id, estado: 'Respondida' }),
      },
      {
        guardarRespuestaConFuentes: async (datos) => {
          guardadoEnTx = datos;
          return 22;
        },
      },
      {
        ragAssist: async (payload) => {
          payloadEnviado = payload;
          return {
            ok: true,
            estado: 'Respondida',
            solucion_sugerida: 'Renovar concesión DHCP [Artículo #11].',
            pasos: ['Ejecutar ipconfig /renew [Artículo #11]'],
            fuentes: [
              { articulo_id: 11, titulo: 'Wi-Fi conectado sin navegación', score: 0.7685 },
              { articulo_id: 99, titulo: 'Artículo inactivo', score: 0.71 },
            ],
          };
        },
      }
    );

    const resultado = await servicio.solicitarAsistencia(1, {});
    assert.equal(payloadEnviado.incidente_id, 1);
    assert.equal(payloadEnviado.titulo, 'Sin acceso a internet en piso 2');
    assert.equal(payloadEnviado.descripcion, 'El Wi-Fi conecta pero no navega');
    assert.ok(!('incidente' in payloadEnviado));
    assert.equal(guardadoEnTx.textoRespuesta, 'Renovar concesión DHCP [Artículo #11].');
    assert.deepEqual(guardadoEnTx.pasos, ['Ejecutar ipconfig /renew [Artículo #11]']);
    assert.deepEqual(guardadoEnTx.fuentes, [{ articulo_id: 11, similitud: 0.7685 }]);
    assert.equal(resultado.estado, 'Respondida');
  });

  it('AsistenciaService.reindexarConocimiento lanza 502 UPSTREAM_ERROR si n8n responde ok: false', async () => {
    const servicio = new AsistenciaService(
      {},
      { listarArticulosParaReindexar: async () => [{ id: 1 }] },
      {},
      { syncArticulos: async () => ({ ok: false, detalle: '401 API key not valid' }) }
    );

    await assert.rejects(
      () => servicio.reindexarConocimiento(),
      (err) => err.status === 502 && err.code === 'UPSTREAM_ERROR'
    );
  });

  it('IncidentesService.crear responde 422 INVALID_REFERENCE si la categoría no existe', async () => {
    const servicio = new IncidentesService(
      {},
      { buscarPorId: async () => null },
      { buscarPorId: async () => ({ id: 1 }) }
    );

    await assert.rejects(
      () =>
        servicio.crear({
          titulo: 'Incidente válido',
          descripcion: 'Descripción válida',
          categoria_id: 999,
          usuario_id: 1,
        }),
      (err) => err.status === 422 && err.code === 'INVALID_REFERENCE'
    );
  });
});
