// Autora: Evelyn Barrios
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import { config } from '../src/config/config.js';
import { AuthService } from '../src/services/auth.service.js';
import { AsistenciaService } from '../src/services/asistencia.service.js';
import { IncidentesService } from '../src/services/incidentes.service.js';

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
  config.auth.enabled = false;
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('AuthService + JWT + Roles + Cookie httpOnly (AUTH_ENABLED)', () => {
  it('AuthService.login verifica bcrypt y firma JWT con rol', async () => {
    const hash = await bcrypt.hash('Soporte2026!', 10);
    const auth = new AuthService({
      buscarPorCorreo: async (correo) => ({
        id: 1,
        nombre: 'Ana López',
        correo,
        area: 'Soporte TI',
        rol: 'ADMIN',
        password_hash: hash,
      }),
    });

    const { usuario, token } = await auth.login({ correo: 'ana.lopez@empresa.test', password: 'Soporte2026!' });
    assert.equal(usuario.rol, 'ADMIN');
    assert.ok(token.split('.').length === 3);

    await assert.rejects(
      () => auth.login({ correo: 'ana.lopez@empresa.test', password: 'incorrecta' }),
      (err) => err.status === 401 && err.code === 'UNAUTHENTICATED'
    );
  });

  it('GET /api/auth/me funciona con AUTH_ENABLED=false sin romper compatibilidad', async () => {
    config.auth.enabled = false;
    const res = await fetch(`${baseUrl}/api/auth/me`);
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    assert.equal(json.data.authEnabled, false);
  });

  it('Con AUTH_ENABLED=true exige cookie JWT (401) y bloquea rutas ADMIN a rol USUARIO (403)', async () => {
    config.auth.enabled = true;
    try {
      const sinToken = await fetch(`${baseUrl}/api/analitica/resumen`);
      const json401 = await sinToken.json();
      assert.equal(sinToken.status, 401);
      assert.equal(json401.error.code, 'UNAUTHENTICATED');

      const auth = new AuthService({});
      const tokenUsuario = auth.firmarToken({
        id: 3,
        nombre: 'Diana Morales',
        correo: 'diana.morales@empresa.test',
        area: 'Contabilidad',
        rol: 'USUARIO',
      });

      const analiticaUsuario = await fetch(`${baseUrl}/api/analitica/resumen`, {
        headers: { Cookie: `token=${tokenUsuario}` },
      });
      const json403 = await analiticaUsuario.json();
      assert.equal(analiticaUsuario.status, 403);
      assert.equal(json403.error.code, 'FORBIDDEN');

      const reindexUsuario = await fetch(`${baseUrl}/api/articulos/reindexar`, {
        method: 'POST',
        headers: { Cookie: `token=${tokenUsuario}` },
      });
      assert.equal(reindexUsuario.status, 403);
    } finally {
      config.auth.enabled = false;
    }
  });

  it('Con AUTH_ENABLED=true un USUARIO no puede leer ni consultar RAG de incidentes ajenos (403)', async () => {
    config.auth.enabled = true;
    try {
      const incidentes = new IncidentesService({
        buscarPorId: async () => ({ id: 5, usuario: { id: 9, nombre: 'Otro' } }),
      });
      await assert.rejects(
        () => incidentes.obtenerPorId(5, { id: 3, rol: 'USUARIO' }),
        (err) => err.status === 403 && err.code === 'FORBIDDEN'
      );

      const asistencia = new AsistenciaService({
        buscarPorId: async () => ({ id: 5, descripcion: 'Falla de red', usuario: { id: 9 } }),
      });
      await assert.rejects(
        () => asistencia.solicitarAsistencia(5, {}, { id: 3, rol: 'USUARIO' }),
        (err) => err.status === 403 && err.code === 'FORBIDDEN'
      );
    } finally {
      config.auth.enabled = false;
    }
  });

  it('GET /api/incidentes rechaza fechas imposibles como 2026-02-30 con 400', async () => {
    config.auth.enabled = false;
    const res = await fetch(`${baseUrl}/api/incidentes?fecha_inicio=2026-02-30`);
    const json = await res.json();
    assert.equal(res.status, 400);
    assert.equal(json.ok, false);
    assert.equal(json.error.code, 'VALIDATION_ERROR');
  });
});
