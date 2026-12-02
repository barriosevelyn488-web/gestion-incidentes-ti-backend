// Autora: Evelyn Barrios
// Reglas de seguridad: configuración de producción, algoritmo del JWT y cookie de sesión.
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import { config, revisarConfiguracion } from '../src/config/config.js';
import { AuthController } from '../src/controllers/auth.controller.js';

const base = (extra = {}) => ({
  ...config,
  nodeEnv: 'production',
  corsOrigins: ['https://gestion-incidentes-ti-frontend.vercel.app'],
  auth: { ...config.auth, enabled: true },
  ...extra,
});

describe('revisarConfiguracion (arranque en producción)', () => {
  it('detiene el arranque si falta JWT_SECRET o es el valor de ejemplo', () => {
    assert.equal(revisarConfiguracion(base(), {}).errores.length, 1);
    assert.equal(
      revisarConfiguracion(base(), { JWT_SECRET: 'clave_jwt_local_cambiar_en_env' }).errores.length,
      1
    );
  });

  it('acepta un secreto propio y no avisa nada con auth activa y CORS por lista', () => {
    assert.deepEqual(revisarConfiguracion(base(), { JWT_SECRET: 'un-secreto-largo-de-produccion' }), {
      errores: [],
      avisos: [],
    });
  });

  it('avisa (sin detener) si AUTH_ENABLED no es true o si CORS_ORIGIN es *', () => {
    const { errores, avisos } = revisarConfiguracion(
      base({ auth: { ...config.auth, enabled: false }, corsOrigins: ['*'] }),
      { JWT_SECRET: 'secreto' }
    );
    assert.equal(errores.length, 0);
    assert.equal(avisos.length, 2);
  });

  it('fuera de producción no exige nada (desarrollo y pruebas)', () => {
    assert.deepEqual(revisarConfiguracion({ ...base(), nodeEnv: 'development' }, {}), { errores: [], avisos: [] });
  });
});

describe('JWT y cookie de sesión', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    config.auth.enabled = false;
    await new Promise((resolve) => server.close(resolve));
  });

  it('rechaza un token firmado con otro algoritmo (solo HS256) y uno sin firma', async () => {
    config.auth.enabled = true;
    try {
      const datos = { id: 1, nombre: 'Ana', rol: 'ADMIN' };
      const hs512 = jwt.sign(datos, config.auth.jwtSecret, { algorithm: 'HS512' });
      const sinFirma = jwt.sign(datos, null, { algorithm: 'none' });
      for (const token of [hs512, sinFirma]) {
        const res = await fetch(`${baseUrl}/api/admin/usuarios`, { headers: { Cookie: `token=${token}` } });
        assert.equal(res.status, 401);
      }
      const valido = jwt.sign(datos, config.auth.jwtSecret, { algorithm: 'HS256' });
      assert.equal(jwt.decode(valido, { complete: true }).header.alg, 'HS256');
    } finally {
      config.auth.enabled = false;
    }
  });

  it('la cookie es httpOnly, SameSite=Lax y secure en producción', () => {
    const controlador = new AuthController({});
    const original = config.nodeEnv;
    try {
      config.nodeEnv = 'production';
      const opciones = controlador.opcionesCookie();
      assert.equal(opciones.httpOnly, true);
      assert.equal(opciones.sameSite, 'lax');
      assert.equal(opciones.secure, true);
    } finally {
      config.nodeEnv = original;
    }
  });
});
