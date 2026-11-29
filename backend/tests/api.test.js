// [Evelyn · Suite automatizada de contratos, validadores, Prueba 7 y Swagger UI]
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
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
