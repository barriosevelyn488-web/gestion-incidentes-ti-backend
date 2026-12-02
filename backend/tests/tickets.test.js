// Autora: Evelyn Barrios
// Pruebas del ciclo de vida del ticket, historial, Kanban y radar (docs/DISENO_TICKETS_KANBAN.md).
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { config } from '../src/config/config.js';
import { destinosPermitidos } from '../src/utils/transiciones.js';
import { IncidentesService } from '../src/services/incidentes.service.js';
import { AuthService } from '../src/services/auth.service.js';

const USUARIO = { id: 3, nombre: 'Diana Morales', rol: 'USUARIO' };
const OTRO_USUARIO = { id: 9, nombre: 'Otra Persona', rol: 'USUARIO' };
const ADMIN = { id: 1, nombre: 'Ana López', rol: 'ADMIN' };

function ticket(estado = 'Abierto', duenoId = USUARIO.id) {
  return {
    id: 7,
    titulo: 'Sin internet en el piso 3',
    descripcion: 'Ningún equipo tiene acceso',
    categoria: { id: 1, nombre: 'Conectividad' },
    prioridad: 'Crítica',
    estado,
    usuario: { id: duenoId, nombre: 'Diana Morales' },
  };
}

/** Arma un servicio con modelos falsos que registran lo que se les pide. */
function armarServicio({ estado = 'Abierto', duenoId = USUARIO.id, filasTablero = [], filasRadar = [] } = {}) {
  const registro = { eventos: [], estados: [], actualizaciones: [], eliminados: [], envios: [] };
  let actual = ticket(estado, duenoId);
  const incidenteModel = {
    buscarPorId: async () => (actual ? { ...actual } : null),
    crear: async () => 7,
    actualizar: async (id, campos) => {
      registro.actualizaciones.push(campos);
      actual = { ...actual, ...campos };
    },
    eliminar: async (id) => {
      registro.eliminados.push(id);
      actual = null;
    },
    actualizarEstado: async (id, nuevo, conexion) => {
      registro.estados.push({ id, nuevo, conexion });
      actual = { ...actual, estado: nuevo };
    },
    marcarEnviadoSoporte: async (id, conexion) => {
      registro.envios.push({ id, conexion });
    },
    transaction: async (operacion) => operacion('cx'),
    listarTablero: async (filtros, estados) => {
      registro.filtrosTablero = filtros;
      registro.estadosTablero = estados;
      return filasTablero;
    },
    listarRadar: async (filtros) => {
      registro.filtrosRadar = filtros;
      return filasRadar;
    },
  };
  const eventoModel = {
    registrar: async (evento, conexion) => {
      registro.eventos.push({ ...evento, conexion });
      return registro.eventos.length;
    },
    buscarPorId: async (id) => ({ id, ...registro.eventos[id - 1] }),
    listarPorIncidente: async () => registro.eventos,
  };
  const categoriaModel = { buscarPorId: async (id) => (id === 404 ? null : { id, nombre: 'Software' }) };
  const usuarioModel = { buscarPorId: async (id) => ({ id }) };
  const servicio = new IncidentesService(incidenteModel, categoriaModel, usuarioModel, eventoModel);
  return { servicio, registro };
}

async function conAuth(fn) {
  config.auth.enabled = true;
  try {
    await fn();
  } finally {
    config.auth.enabled = false;
  }
}

describe('Máquina de estados del ticket (destinosPermitidos)', () => {
  it('el dueño USUARIO solo puede enviar a soporte desde Abierto', () => {
    assert.deepEqual(destinosPermitidos({ rol: 'USUARIO', esDueno: true, estadoActual: 'Abierto' }), [
      'En revisión',
    ]);
  });

  it('el USUARIO no cambia el estado una vez enviado: lo actualiza soporte', () => {
    for (const estadoActual of ['En revisión', 'Demorado', 'Resuelto', 'En proceso', 'Cerrado']) {
      assert.deepEqual(destinosPermitidos({ rol: 'USUARIO', esDueno: true, estadoActual }), []);
    }
  });

  it('un USUARIO ajeno no tiene destinos', () => {
    assert.deepEqual(destinosPermitidos({ rol: 'USUARIO', esDueno: false, estadoActual: 'Abierto' }), []);
  });

  it('el ADMIN mueve entre las 3 columnas del Kanban, excepto la actual', () => {
    assert.deepEqual(destinosPermitidos({ rol: 'ADMIN', esDueno: false, estadoActual: 'En revisión' }), [
      'Demorado',
      'Resuelto',
    ]);
    assert.deepEqual(destinosPermitidos({ rol: 'ADMIN', esDueno: false, estadoActual: 'Resuelto' }), [
      'En revisión',
      'Demorado',
    ]);
  });
});

describe('IncidentesService · cambiarEstado', () => {
  it('USUARIO dueño envía a soporte: actualiza en transacción y registra evento ESTADO', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio();
      const res = await servicio.cambiarEstado(7, { estado: 'En revisión', comentario: 'No me funcionó' }, USUARIO);
      assert.equal(res.estado, 'En revisión');
      assert.deepEqual(registro.estados, [{ id: 7, nuevo: 'En revisión', conexion: 'cx' }]);
      assert.equal(registro.eventos.length, 1);
      assert.equal(registro.eventos[0].tipo, 'ESTADO');
      assert.equal(registro.eventos[0].estadoAnterior, 'Abierto');
      assert.equal(registro.eventos[0].estadoNuevo, 'En revisión');
      assert.equal(registro.eventos[0].comentario, 'No me funcionó');
      assert.equal(registro.eventos[0].usuarioId, USUARIO.id);
      assert.equal(registro.eventos[0].conexion, 'cx');
      assert.deepEqual(registro.envios, [{ id: 7, conexion: 'cx' }]);
    });
  });

  it('rechaza transición no permitida con 422 INVALID_TRANSITION y lista destinos', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio();
      await assert.rejects(
        () => servicio.cambiarEstado(7, { estado: 'En proceso' }, USUARIO),
        (err) =>
          err.status === 422 &&
          err.code === 'INVALID_TRANSITION' &&
          err.details[0].message.includes('En revisión')
      );
      assert.equal(registro.estados.length, 0);
    });
  });

  it('rechaza el mismo estado con 409 CONFLICT', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio({ estado: 'Demorado' });
      await assert.rejects(
        () => servicio.cambiarEstado(7, { estado: 'Demorado' }, ADMIN),
        (err) => err.status === 409 && err.code === 'CONFLICT'
      );
    });
  });

  it('USUARIO ajeno recibe 403 FORBIDDEN', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio();
      await assert.rejects(
        () => servicio.cambiarEstado(7, { estado: 'En revisión' }, OTRO_USUARIO),
        (err) => err.status === 403 && err.code === 'FORBIDDEN'
      );
    });
  });

  it('ADMIN mueve en el Kanban de En revisión a Demorado', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio({ estado: 'En revisión' });
      const res = await servicio.cambiarEstado(7, { estado: 'Demorado' }, ADMIN);
      assert.equal(res.estado, 'Demorado');
    });
  });

  it('el dueño no puede marcar Resuelto: eso lo decide soporte (422)', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio({ estado: 'Abierto' });
      await assert.rejects(
        () => servicio.cambiarEstado(7, { estado: 'Resuelto' }, USUARIO),
        (err) => err.status === 422 && err.code === 'INVALID_TRANSITION'
      );
    });
  });

  it('ADMIN no puede devolver un ticket a Abierto', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio({ estado: 'Demorado' });
      await assert.rejects(
        () => servicio.cambiarEstado(7, { estado: 'Abierto' }, ADMIN),
        (err) => err.status === 422 && err.code === 'INVALID_TRANSITION'
      );
    });
  });

  it('en modo abierto (AUTH_ENABLED=false) actúa como admin y el evento no tiene usuario', async () => {
    config.auth.enabled = false;
    const { servicio, registro } = armarServicio({ estado: 'En revisión' });
    await servicio.cambiarEstado(7, { estado: 'Resuelto' }, undefined);
    assert.equal(registro.eventos[0].usuarioId, null);
  });
});

describe('IncidentesService · crear, editar, borrar, comentar e historial', () => {
  it('crear registra el evento CREADO', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio();
      await servicio.crear(
        { titulo: 'Sin internet', descripcion: 'Piso 3', categoria_id: 1, prioridad: 'Alta' },
        USUARIO
      );
      assert.equal(registro.eventos[0].tipo, 'CREADO');
      assert.equal(registro.eventos[0].estadoNuevo, 'Abierto');
      assert.equal(registro.eventos[0].usuarioId, USUARIO.id);
    });
  });

  it('el dueño edita su ticket Abierto y queda evento EDITADO con los campos', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio();
      const res = await servicio.actualizar(7, { prioridad: 'Media', titulo: 'Sin internet piso 3' }, USUARIO);
      assert.deepEqual(registro.actualizaciones, [{ titulo: 'Sin internet piso 3', prioridad: 'Media' }]);
      assert.equal(res.prioridad, 'Media');
      assert.equal(registro.eventos[0].tipo, 'EDITADO');
      assert.match(registro.eventos[0].comentario, /titulo/);
      assert.match(registro.eventos[0].comentario, /prioridad/);
    });
  });

  it('el dueño edita y borra aunque el ticket ya esté en soporte', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio({ estado: 'Demorado' });
      const editado = await servicio.actualizar(7, { prioridad: 'Baja' }, USUARIO);
      assert.equal(editado.prioridad, 'Baja');
      assert.equal(registro.eventos[0].tipo, 'EDITADO');
      const borrado = await servicio.eliminar(7, USUARIO);
      assert.deepEqual(borrado, { id: 7, eliminado: true });
    });
  });

  it('el ADMIN edita y borra en cualquier estado', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio({ estado: 'Resuelto' });
      await servicio.actualizar(7, { prioridad: 'Alta' }, ADMIN);
      const res = await servicio.eliminar(7, ADMIN);
      assert.deepEqual(res, { id: 7, eliminado: true });
      assert.deepEqual(registro.eliminados, [7]);
    });
  });

  it('editar con una categoría inexistente responde 422 INVALID_REFERENCE', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio();
      await assert.rejects(
        () => servicio.actualizar(7, { categoria_id: 404 }, USUARIO),
        (err) => err.status === 422 && err.code === 'INVALID_REFERENCE'
      );
    });
  });

  it('un USUARIO ajeno no puede editar, borrar, comentar ni ver el historial (403)', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio();
      for (const accion of [
        () => servicio.actualizar(7, { prioridad: 'Baja' }, OTRO_USUARIO),
        () => servicio.eliminar(7, OTRO_USUARIO),
        () => servicio.comentar(7, { comentario: 'Hola' }, OTRO_USUARIO),
        () => servicio.listarEventos(7, OTRO_USUARIO),
      ]) {
        await assert.rejects(accion, (err) => err.status === 403 && err.code === 'FORBIDDEN');
      }
    });
  });

  it('el ADMIN comenta y el comentario queda en el historial del ticket', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio({ estado: 'Demorado' });
      const evento = await servicio.comentar(7, { comentario: 'Esperando el repuesto' }, ADMIN);
      assert.equal(evento.tipo, 'COMENTARIO');
      assert.equal(evento.comentario, 'Esperando el repuesto');
      const historial = await servicio.listarEventos(7, USUARIO);
      assert.equal(historial.length, 1);
    });
  });

  it('un ticket inexistente responde 404 NOT_FOUND', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio();
      await servicio.eliminar(7, ADMIN);
      await assert.rejects(
        () => servicio.cambiarEstado(7, { estado: 'Cerrado' }, ADMIN),
        (err) => err.status === 404 && err.code === 'NOT_FOUND'
      );
    });
  });
});

describe('IncidentesService · tablero Kanban y radar', () => {
  const fila = (id, estado, prioridad = 'Alta', categoria = 'Conectividad') => ({
    id,
    titulo: `Ticket ${id}`,
    estado,
    prioridad,
    categoria: { id: 1, nombre: categoria },
    usuario: { id: 3 },
  });

  it('tablero agrupa en En revisión, Demorado y Resuelto y calcula los KPIs del panel', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio({
        filasTablero: {
          items: [fila(1, 'En revisión'), fila(2, 'Demorado'), fila(3, 'En revisión'), fila(4, 'Resuelto')],
          totales: { 'En revisión': 2, Demorado: 1, Resuelto: 1 },
        },
      });
      const { columnas, resumen } = await servicio.tablero({}, ADMIN);
      assert.deepEqual(registro.estadosTablero, ['En revisión', 'Demorado', 'Resuelto']);
      assert.deepEqual(
        columnas.map((c) => c.estado),
        ['En revisión', 'Demorado', 'Resuelto']
      );
      assert.deepEqual(columnas[0].items.map((i) => i.id), [1, 3]);
      assert.deepEqual(resumen, {
        enviados_soporte: 4,
        en_revision: 2,
        demorados: 1,
        resueltos: 1,
        porcentaje_resueltos: 25,
      });
    });
  });

  it('tablero vacío no divide entre cero', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio({ filasTablero: { items: [], totales: {} } });
      const { resumen } = await servicio.tablero({}, ADMIN);
      assert.equal(resumen.porcentaje_resueltos, 0);
    });
  });

  it('tablero y radar de un USUARIO filtran por su id; los del ADMIN no', async () => {
    await conAuth(async () => {
      const { servicio, registro } = armarServicio({ filasTablero: { items: [], totales: {} } });
      await servicio.tablero({ categoria_id: '2' }, USUARIO);
      assert.equal(registro.filtrosTablero.usuarioId, USUARIO.id);
      assert.equal(registro.filtrosTablero.categoriaId, 2);
      await servicio.radar({}, USUARIO);
      assert.equal(registro.filtrosRadar.usuarioId, USUARIO.id);
      await servicio.radar({}, ADMIN);
      assert.equal(registro.filtrosRadar.usuarioId, null);
    });
  });

  it('radar devuelve los tickets activos y el resumen por prioridad y categoría', async () => {
    await conAuth(async () => {
      const { servicio } = armarServicio({
        filasRadar: [
          { ...fila(1, 'Abierto', 'Crítica'), horas_abierto: 2 },
          { ...fila(2, 'En proceso', 'Crítica', 'Software'), horas_abierto: 30 },
          { ...fila(3, 'En revisión', 'Baja'), horas_abierto: 5 },
        ],
      });
      const radar = await servicio.radar({}, ADMIN);
      assert.equal(radar.total, 3);
      assert.equal(radar.items.length, 3);
      assert.deepEqual(radar.resumen.por_prioridad, { Crítica: 2, Alta: 0, Media: 0, Baja: 1 });
      assert.deepEqual(radar.resumen.por_categoria, [
        { nombre: 'Conectividad', total: 2 },
        { nombre: 'Software', total: 1 },
      ]);
    });
  });
});

describe('Rutas HTTP de tickets', () => {
  let server;
  let baseUrl;
  let tokenUsuario;

  before(async () => {
    tokenUsuario = new AuthService({}).firmarToken({ ...USUARIO, correo: 'diana@x.test', area: 'Contabilidad' });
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

  it('sin sesión, tablero, radar, eventos y comentarios responden 401', async () => {
    await conAuth(async () => {
      for (const [metodo, ruta] of [
        ['GET', '/api/incidentes/tablero'],
        ['GET', '/api/incidentes/radar'],
        ['GET', '/api/incidentes/7/eventos'],
        ['POST', '/api/incidentes/7/comentarios'],
        ['PUT', '/api/incidentes/7'],
        ['DELETE', '/api/incidentes/7'],
      ]) {
        const res = await fetch(`${baseUrl}${ruta}`, { method: metodo });
        assert.equal(res.status, 401, `${metodo} ${ruta}`);
      }
    });
  });

  it('PATCH estado con estado inválido responde 400 antes de tocar la base', async () => {
    await conAuth(async () => {
      const res = await fetch(`${baseUrl}/api/incidentes/7/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: `token=${tokenUsuario}` },
        body: JSON.stringify({ estado: 'En espera' }),
      });
      const json = await res.json();
      assert.equal(res.status, 400);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });
  });

  it('PUT sin ningún campo editable responde 400', async () => {
    await conAuth(async () => {
      const res = await fetch(`${baseUrl}/api/incidentes/7`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: `token=${tokenUsuario}` },
        body: JSON.stringify({ estado: 'Cerrado' }),
      });
      assert.equal(res.status, 400);
    });
  });

  it('POST comentarios vacío o de más de 1000 caracteres responde 400', async () => {
    await conAuth(async () => {
      for (const comentario of ['   ', 'x'.repeat(1001)]) {
        const res = await fetch(`${baseUrl}/api/incidentes/7/comentarios`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: `token=${tokenUsuario}` },
          body: JSON.stringify({ comentario }),
        });
        assert.equal(res.status, 400);
      }
    });
  });

  it('GET tablero con prioridad inválida responde 400 (no lo captura /:id)', async () => {
    await conAuth(async () => {
      const res = await fetch(`${baseUrl}/api/incidentes/tablero?prioridad=Urgente`, {
        headers: { Cookie: `token=${tokenUsuario}` },
      });
      const json = await res.json();
      assert.equal(res.status, 400);
      assert.equal(json.error.details[0].field, 'prioridad');
    });
  });
});

describe('HistorialService · historial de asistencias del usuario', () => {
  it('USUARIO ve solo sus consultas; ADMIN todas; limit se acota a 1..100', async () => {
    const { HistorialService } = await import('../src/services/historial.service.js');
    const pedidos = [];
    const servicio = new HistorialService({}, {
      listarHistorial: async (filtros) => {
        pedidos.push(filtros);
        return [];
      },
    });
    await conAuth(async () => {
      await servicio.listarHistorial({}, USUARIO);
      await servicio.listarHistorial({ limit: 500 }, ADMIN);
    });
    assert.deepEqual(pedidos, [
      { usuarioId: USUARIO.id, limit: 50 },
      { usuarioId: null, limit: 100 },
    ]);
  });
});
