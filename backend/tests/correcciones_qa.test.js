// [Majo · Revisión QA · Pruebas de las correcciones de seguridad y validación]
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { config } from '../src/config/config.js';
import { IncidentesService } from '../src/services/incidentes.service.js';

let server;
let base;
const sesionOriginal = config.auth.enabled;

before(async () => {
  config.auth.enabled = false; // aquí se prueba la validación, no los permisos
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => {
  config.auth.enabled = sesionOriginal;
  return new Promise((resolve) => server.close(resolve));
});

const enviar = (ruta, cuerpo, metodo = 'POST') =>
  fetch(`${base}${ruta}`, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

describe('Validación de entradas raras', () => {
  it('la calificación rechaza arreglos y números escritos como texto', async () => {
    for (const puntuacion of [[3], '4', 4.5, 0, 6]) {
      const res = await enviar('/respuestas/1/calificacion', { puntuacion });
      assert.equal(res.status, 400, `puntuacion ${JSON.stringify(puntuacion)}`);
    }
  });

  it('los filtros de analítica rechazan parámetros repetidos', async () => {
    for (const consulta of ['categoria_id=1&categoria_id=2', 'prioridad=Alta&prioridad=Baja', 'fecha_inicio=2026-01-01&fecha_inicio=2026-02-01']) {
      const res = await fetch(`${base}/analitica/resumen?${consulta}`);
      assert.equal(res.status, 400, consulta);
    }
  });

  it('crear un incidente rechaza categoria_id y usuario_id como arreglos', async () => {
    const base = { titulo: 'Prueba de validación', descripcion: 'x', prioridad: 'Alta' };
    assert.equal((await enviar('/incidentes', { ...base, categoria_id: [], usuario_id: 1 })).status, 400);
    assert.equal((await enviar('/incidentes', { ...base, categoria_id: 1, usuario_id: [1] })).status, 400);
  });

  it('un cuerpo de más de 1 MB responde 413 y no 500', async () => {
    const res = await fetch(`${base}/incidentes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ descripcion: 'x'.repeat(1_200_000) }),
    });
    assert.equal(res.status, 413);
  });
});

describe('Registro abierto', () => {
  it('está desactivado salvo que REGISTRO_PUBLICO sea true', async () => {
    const res = await enviar('/auth/register', {
      nombre: 'Persona Nueva',
      correo: 'nueva@empresa.test',
      area: 'Ventas',
      password: 'una-clave-larga-123',
    });
    assert.equal(res.status, 403);
  });
});

describe('IncidentesService.crear', () => {
  const modelos = () => {
    const registro = { creados: [], eliminados: [] };
    const incidenteModel = {
      crear: async (datos) => {
        registro.creados.push(datos);
        return 77;
      },
      buscarPorId: async () => ({ id: 77 }),
      eliminar: async (id) => registro.eliminados.push(id),
    };
    const categoriaModel = { buscarPorId: async () => ({ id: 1 }) };
    const usuarioModel = { buscarPorId: async () => ({ id: 3 }) };
    return { registro, incidenteModel, categoriaModel, usuarioModel };
  };
  const cuerpo = { titulo: 'Sin internet', descripcion: 'Sin red', categoria_id: 1, prioridad: 'Alta', usuario_id: 3, estado: 'Resuelto' };

  it('un USUARIO no puede crear un ticket ya resuelto', async () => {
    const { registro, incidenteModel, categoriaModel, usuarioModel } = modelos();
    const servicio = new IncidentesService(incidenteModel, categoriaModel, usuarioModel, { registrar: async () => {} });
    config.auth.enabled = true;
    try {
      await servicio.crear(cuerpo, { id: 3, rol: 'USUARIO' });
    } finally {
      config.auth.enabled = false;
    }
    assert.equal(registro.creados[0].estado, 'Abierto');
  });

  it('soporte sí puede elegir el estado inicial', async () => {
    const { registro, incidenteModel, categoriaModel, usuarioModel } = modelos();
    const servicio = new IncidentesService(incidenteModel, categoriaModel, usuarioModel, { registrar: async () => {} });
    await servicio.crear(cuerpo, { id: 1, rol: 'ADMIN' });
    assert.equal(registro.creados[0].estado, 'Resuelto');
  });

  it('si no se puede guardar el historial, el ticket no queda creado', async () => {
    const { registro, incidenteModel, categoriaModel, usuarioModel } = modelos();
    const fallido = { registrar: async () => { throw new Error('tabla ausente'); } };
    const servicio = new IncidentesService(incidenteModel, categoriaModel, usuarioModel, fallido);
    await assert.rejects(servicio.crear(cuerpo, { id: 1, rol: 'ADMIN' }), /tabla ausente/);
    assert.deepEqual(registro.eliminados, [77]);
  });
});
