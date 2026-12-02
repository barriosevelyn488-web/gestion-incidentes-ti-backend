// Autora: Evelyn Barrios
// Pruebas de la gestión de usuarios del admin y del login de cuentas desactivadas.
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import { config } from '../src/config/config.js';
import { AuthService } from '../src/services/auth.service.js';
import { UsuariosService } from '../src/services/usuarios.service.js';

const ADMIN = { id: 1, nombre: 'Ana López', rol: 'ADMIN' };

function armarServicio(existentes = {}) {
  const registro = { creados: [], actualizaciones: [], filtros: null };
  const usuarios = {
    1: { id: 1, nombre: 'Ana López', correo: 'ana.lopez@empresa.test', area: 'Soporte TI', rol: 'ADMIN', activo: true },
    3: { id: 3, nombre: 'Diana Morales', correo: 'diana.morales@empresa.test', area: 'Contabilidad', rol: 'USUARIO', activo: true },
    ...existentes,
  };
  const usuarioModel = {
    listarAdmin: async (filtros) => {
      registro.filtros = filtros;
      return Object.values(usuarios);
    },
    buscarAdminPorId: async (id) => usuarios[id] || null,
    buscarPorCorreo: async (correo) => Object.values(usuarios).find((u) => u.correo === correo) || null,
    crear: async (datos) => {
      registro.creados.push(datos);
      usuarios[11] = { id: 11, ...datos, activo: true };
      return usuarios[11];
    },
    actualizar: async (id, campos) => {
      registro.actualizaciones.push({ id, campos });
      usuarios[id] = { ...usuarios[id], ...campos };
    },
    eliminar: async (id) => {
      registro.eliminados = [...(registro.eliminados || []), id];
      delete usuarios[id];
    },
  };
  return { servicio: new UsuariosService(usuarioModel), registro };
}

describe('UsuariosService (admin)', () => {
  it('listar pasa los filtros normalizados al modelo', async () => {
    const { servicio, registro } = armarServicio();
    await servicio.listar({ q: ' diana ', rol: 'USUARIO', activo: false });
    assert.deepEqual(registro.filtros, { q: 'diana', rol: 'USUARIO', activo: false });
  });

  it('crear guarda el correo en minúsculas, la contraseña hasheada y el rol pedido', async () => {
    const { servicio, registro } = armarServicio();
    const creado = await servicio.crear({
      nombre: 'Luis Pérez',
      correo: 'Luis.Perez@Empresa.test',
      area: 'Ventas',
      password: 'Clave2026!',
      rol: 'ADMIN',
    });
    assert.equal(creado.id, 11);
    assert.equal(registro.creados[0].correo, 'luis.perez@empresa.test');
    assert.equal(registro.creados[0].rol, 'ADMIN');
    assert.ok(await bcrypt.compare('Clave2026!', registro.creados[0].passwordHash));
  });

  it('crear con un correo ya registrado responde 409 CONFLICT', async () => {
    const { servicio } = armarServicio();
    await assert.rejects(
      () =>
        servicio.crear({ nombre: 'Otra', correo: 'diana.morales@empresa.test', area: 'X', password: '123456' }),
      (err) => err.status === 409 && err.code === 'CONFLICT'
    );
  });

  it('actualizar cambia rol, desactiva y restablece la contraseña de otro usuario', async () => {
    const { servicio, registro } = armarServicio();
    const res = await servicio.actualizar(3, { rol: 'ADMIN', activo: false, password: 'Nueva2026!' }, ADMIN);
    assert.equal(res.rol, 'ADMIN');
    assert.equal(res.activo, false);
    const { campos } = registro.actualizaciones[0];
    assert.equal(campos.password, undefined);
    assert.ok(await bcrypt.compare('Nueva2026!', campos.passwordHash));
  });

  it('un admin no puede desactivarse ni quitarse el rol a sí mismo (422 SELF_LOCKOUT)', async () => {
    const { servicio } = armarServicio();
    for (const cambio of [{ activo: false }, { rol: 'USUARIO' }]) {
      await assert.rejects(
        () => servicio.actualizar(1, cambio, ADMIN),
        (err) => err.status === 422 && err.code === 'SELF_LOCKOUT'
      );
    }
  });

  it('un admin sí puede editar su propio nombre y área', async () => {
    const { servicio } = armarServicio();
    const res = await servicio.actualizar(1, { nombre: 'Ana L.', area: 'Soporte' }, ADMIN);
    assert.equal(res.nombre, 'Ana L.');
  });

  it('eliminar borra un usuario sin tickets', async () => {
    const { servicio, registro } = armarServicio({
      12: { id: 12, nombre: 'Diego Morales', rol: 'USUARIO', activo: false, total_incidentes: 0 },
    });
    assert.deepEqual(await servicio.eliminar(12, ADMIN), { id: 12, eliminado: true });
    assert.deepEqual(registro.eliminados, [12]);
  });

  it('eliminar un usuario con tickets responde 409 y pide desactivarlo', async () => {
    const { servicio } = armarServicio({
      13: { id: 13, nombre: 'Luis Pérez', rol: 'USUARIO', activo: true, total_incidentes: 2 },
    });
    await assert.rejects(
      () => servicio.eliminar(13, ADMIN),
      (err) => err.status === 409 && /desactívalo/.test(err.message)
    );
  });

  it('un admin no puede eliminarse a sí mismo (422 SELF_LOCKOUT)', async () => {
    const { servicio } = armarServicio();
    await assert.rejects(
      () => servicio.eliminar(1, ADMIN),
      (err) => err.status === 422 && err.code === 'SELF_LOCKOUT'
    );
  });

  it('actualizar un usuario inexistente responde 404 NOT_FOUND', async () => {
    const { servicio } = armarServicio();
    await assert.rejects(
      () => servicio.actualizar(99, { nombre: 'Nadie' }, ADMIN),
      (err) => err.status === 404 && err.code === 'NOT_FOUND'
    );
  });
});

describe('Login de cuentas desactivadas', () => {
  it('rechaza con 403 ACCOUNT_DISABLED a un usuario con activo = 0 y clave correcta', async () => {
    const hash = await bcrypt.hash('Soporte2026!', 10);
    const auth = new AuthService({
      buscarPorCorreo: async (correo) => ({ id: 3, correo, rol: 'USUARIO', activo: 0, password_hash: hash }),
    });
    await assert.rejects(
      () => auth.login({ correo: 'diana.morales@empresa.test', password: 'Soporte2026!' }),
      (err) => err.status === 403 && err.code === 'ACCOUNT_DISABLED'
    );
  });

  it('con clave incorrecta sigue respondiendo 401 aunque la cuenta esté desactivada', async () => {
    const hash = await bcrypt.hash('Soporte2026!', 10);
    const auth = new AuthService({
      buscarPorCorreo: async (correo) => ({ id: 3, correo, rol: 'USUARIO', activo: 0, password_hash: hash }),
    });
    await assert.rejects(
      () => auth.login({ correo: 'diana.morales@empresa.test', password: 'otra' }),
      (err) => err.status === 401
    );
  });

  it('una base sin la columna activo (antes de la migración 06) sigue permitiendo el login', async () => {
    const hash = await bcrypt.hash('Soporte2026!', 10);
    const auth = new AuthService({
      buscarPorCorreo: async (correo) => ({ id: 3, correo, rol: 'USUARIO', password_hash: hash }),
    });
    const { usuario } = await auth.login({ correo: 'diana.morales@empresa.test', password: 'Soporte2026!' });
    assert.equal(usuario.id, 3);
  });
});

describe('Rutas /api/admin/usuarios', () => {
  let server;
  let baseUrl;
  const firmar = (u) => new AuthService({}).firmarToken({ correo: 'x@x.test', area: 'X', ...u });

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

  it('sin sesión responde 401 y un USUARIO recibe 403', async () => {
    config.auth.enabled = true;
    try {
      const sin = await fetch(`${baseUrl}/api/admin/usuarios`);
      assert.equal(sin.status, 401);
      const usuario = await fetch(`${baseUrl}/api/admin/usuarios`, {
        headers: { Cookie: `token=${firmar({ id: 3, nombre: 'Diana', rol: 'USUARIO' })}` },
      });
      assert.equal(usuario.status, 403);
    } finally {
      config.auth.enabled = false;
    }
  });

  it('POST con datos inválidos responde 400 antes de tocar la base', async () => {
    config.auth.enabled = true;
    try {
      const cookie = `token=${firmar({ id: 1, nombre: 'Ana', rol: 'ADMIN' })}`;
      for (const cuerpo of [
        { nombre: 'Luis Pérez', correo: 'no-es-correo', area: 'Ventas', password: 'Clave2026!' },
        { nombre: 'Luis Pérez', correo: 'luis@x.test', area: 'Ventas', password: '123' },
        { nombre: 'Luis Pérez', correo: 'luis@x.test', area: 'Ventas', password: 'Clave2026!', rol: 'SUPER' },
      ]) {
        const res = await fetch(`${baseUrl}/api/admin/usuarios`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: JSON.stringify(cuerpo),
        });
        assert.equal(res.status, 400, JSON.stringify(cuerpo));
      }
    } finally {
      config.auth.enabled = false;
    }
  });

  it('PATCH sin campos editables o con activo no booleano responde 400', async () => {
    config.auth.enabled = true;
    try {
      const cookie = `token=${firmar({ id: 1, nombre: 'Ana', rol: 'ADMIN' })}`;
      for (const cuerpo of [{ correo: 'nuevo@x.test' }, { activo: 'quizas' }]) {
        const res = await fetch(`${baseUrl}/api/admin/usuarios/3`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Cookie: cookie },
          body: JSON.stringify(cuerpo),
        });
        assert.equal(res.status, 400, JSON.stringify(cuerpo));
      }
    } finally {
      config.auth.enabled = false;
    }
  });
});
