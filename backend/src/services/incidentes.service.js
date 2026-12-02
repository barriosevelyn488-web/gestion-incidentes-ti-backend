// Autora: Evelyn Barrios
import { BaseService } from './base.service.js';
import { config } from '../config/config.js';
import { incidenteModel as defaultIncidenteModel } from '../models/incidente.model.js';
import { categoriaModel as defaultCategoriaModel } from '../models/categoria.model.js';
import { usuarioModel as defaultUsuarioModel } from '../models/usuario.model.js';
import { eventoModel as defaultEventoModel } from '../models/evento.model.js';
import { construirMetaPaginacion, parsearPaginacion } from '../utils/paginacion.js';
import { ESTADOS_TABLERO, PRIORIDADES_VALIDAS } from '../utils/filtros.js';
import { destinosPermitidos } from '../utils/transiciones.js';

export class IncidentesService extends BaseService {
  constructor(
    incidenteModel = defaultIncidenteModel,
    categoriaModel = defaultCategoriaModel,
    usuarioModel = defaultUsuarioModel,
    eventoModel = defaultEventoModel
  ) {
    super();
    this.incidenteModel = incidenteModel;
    this.categoriaModel = categoriaModel;
    this.usuarioModel = usuarioModel;
    this.eventoModel = eventoModel;
  }

  /**
   * Quién hace la acción. Con AUTH_ENABLED=false se trabaja en "modo abierto":
   * se actúa como admin y los eventos quedan sin usuario.
   */
  actor(usuarioActual) {
    if (!config.auth.enabled) {
      return { esAdmin: true, usuarioId: null };
    }
    return {
      esAdmin: usuarioActual?.rol === 'ADMIN',
      usuarioId: usuarioActual?.id ? Number(usuarioActual.id) : null,
    };
  }

  /** Id para filtrar listados: un USUARIO solo ve lo suyo. */
  filtroDueno(usuarioActual) {
    return config.auth.enabled && usuarioActual?.rol === 'USUARIO' ? Number(usuarioActual.id) : null;
  }

  esDueno(incidente, usuarioActual) {
    return Number(incidente.usuario?.id) === Number(usuarioActual?.id);
  }

  async listar(query = {}, usuarioActual = null) {
    const { page, limit, offset } = parsearPaginacion(query);
    const filtros = {
      categoriaId: query.categoria_id ? Number(query.categoria_id) : null,
      prioridad: query.prioridad ? String(query.prioridad).trim() : null,
      estado: query.estado ? String(query.estado).trim() : null,
      fechaInicio: query.fecha_inicio ? String(query.fecha_inicio).trim() : null,
      fechaFin: query.fecha_fin ? String(query.fecha_fin).trim() : null,
      q: query.q ? String(query.q).trim() : null,
      usuarioId: this.filtroDueno(usuarioActual),
    };

    const { items, total } = await this.incidenteModel.listar(filtros, { limit, offset });
    return {
      data: items,
      meta: construirMetaPaginacion(page, limit, total),
    };
  }

  async obtenerPorId(id, usuarioActual = null) {
    const incidente = await this.incidenteModel.buscarPorId(Number(id));
    if (!incidente) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un incidente con id ${id}`);
    }

    if (
      config.auth.enabled &&
      usuarioActual?.rol === 'USUARIO' &&
      Number(incidente.usuario?.id) !== Number(usuarioActual.id)
    ) {
      throw this.crearError(403, 'FORBIDDEN', 'Solo puedes consultar tus propios incidentes');
    }

    return incidente;
  }

  async validarCategoria(categoriaId) {
    const categoria = await this.categoriaModel.buscarPorId(categoriaId);
    if (!categoria) {
      throw this.crearError(422, 'INVALID_REFERENCE', `No existe la categoría con id ${categoriaId}`, [
        { field: 'categoria_id', message: 'La categoría indicada no existe' },
      ]);
    }
  }

  async crear(body, usuarioActual = null) {
    const categoriaId = Number(body.categoria_id);
    const usuarioId =
      config.auth.enabled && usuarioActual?.rol === 'USUARIO'
        ? Number(usuarioActual.id)
        : Number(body.usuario_id);

    await this.validarCategoria(categoriaId);

    const usuario = await this.usuarioModel.buscarPorId(usuarioId);
    if (!usuario) {
      throw this.crearError(422, 'INVALID_REFERENCE', `No existe el usuario con id ${usuarioId}`, [
        { field: 'usuario_id', message: 'El usuario indicado no existe' },
      ]);
    }

    // Solo soporte puede crear un ticket en otro estado; el usuario siempre empieza en Abierto.
    const esUsuario = config.auth.enabled && usuarioActual?.rol === 'USUARIO';
    const estado = esUsuario ? 'Abierto' : body.estado || 'Abierto';
    const nuevoId = await this.incidenteModel.crear({
      titulo: String(body.titulo).trim(),
      descripcion: String(body.descripcion).trim(),
      categoriaId,
      prioridad: body.prioridad || 'Media',
      estado,
      usuarioId,
    });

    try {
      await this.eventoModel.registrar({
        incidenteId: nuevoId,
        usuarioId: this.actor(usuarioActual).usuarioId,
        tipo: 'CREADO',
        estadoNuevo: estado,
      });
    } catch (error) {
      // Sin historial no se deja el ticket: el usuario ve el error y puede reintentar.
      await this.incidenteModel.eliminar(nuevoId);
      throw error;
    }

    return this.incidenteModel.buscarPorId(nuevoId);
  }

  async actualizar(id, body, usuarioActual = null) {
    // Dueño o admin, en cualquier estado; obtenerPorId ya bloquea tickets ajenos (403).
    const incidente = await this.obtenerPorId(id, usuarioActual);

    const campos = {};
    if (body.titulo !== undefined) campos.titulo = String(body.titulo).trim();
    if (body.descripcion !== undefined) campos.descripcion = String(body.descripcion).trim();
    if (body.categoria_id !== undefined) {
      campos.categoriaId = Number(body.categoria_id);
      await this.validarCategoria(campos.categoriaId);
    }
    if (body.prioridad !== undefined) campos.prioridad = String(body.prioridad).trim();

    await this.incidenteModel.actualizar(incidente.id, campos);
    await this.eventoModel.registrar({
      incidenteId: incidente.id,
      usuarioId: this.actor(usuarioActual).usuarioId,
      tipo: 'EDITADO',
      comentario: `Campos editados: ${Object.keys(campos)
        .map((clave) => (clave === 'categoriaId' ? 'categoria_id' : clave))
        .join(', ')}`,
    });

    return this.incidenteModel.buscarPorId(incidente.id);
  }

  async eliminar(id, usuarioActual = null) {
    const incidente = await this.obtenerPorId(id, usuarioActual);
    await this.incidenteModel.eliminar(incidente.id);
    return { id: incidente.id, eliminado: true };
  }

  async cambiarEstado(id, { estado, comentario } = {}, usuarioActual = null) {
    const incidente = await this.obtenerPorId(id, usuarioActual);
    const { esAdmin, usuarioId } = this.actor(usuarioActual);

    if (incidente.estado === estado) {
      throw this.crearError(409, 'CONFLICT', `El ticket ya está en estado "${estado}"`);
    }

    const destinos = destinosPermitidos({
      rol: esAdmin ? 'ADMIN' : 'USUARIO',
      esDueno: this.esDueno(incidente, usuarioActual),
      estadoActual: incidente.estado,
    });
    if (!destinos.includes(estado)) {
      throw this.crearError(
        422,
        'INVALID_TRANSITION',
        `No se puede pasar de "${incidente.estado}" a "${estado}"`,
        [
          {
            field: 'estado',
            message: destinos.length
              ? `Estados permitidos: ${destinos.join(', ')}`
              : 'Este ticket no admite cambios de estado desde tu rol',
          },
        ]
      );
    }

    await this.incidenteModel.transaction(async (conexion) => {
      await this.incidenteModel.actualizarEstado(incidente.id, estado, conexion);
      if (ESTADOS_TABLERO.includes(estado)) {
        await this.incidenteModel.marcarEnviadoSoporte(incidente.id, conexion);
      }
      await this.eventoModel.registrar(
        {
          incidenteId: incidente.id,
          usuarioId,
          tipo: 'ESTADO',
          estadoAnterior: incidente.estado,
          estadoNuevo: estado,
          comentario: comentario ? String(comentario).trim() : null,
        },
        conexion
      );
    });

    return this.incidenteModel.buscarPorId(incidente.id);
  }

  async listarEventos(id, usuarioActual = null) {
    const incidente = await this.obtenerPorId(id, usuarioActual);
    return this.eventoModel.listarPorIncidente(incidente.id);
  }

  async comentar(id, { comentario }, usuarioActual = null) {
    const incidente = await this.obtenerPorId(id, usuarioActual);
    const eventoId = await this.eventoModel.registrar({
      incidenteId: incidente.id,
      usuarioId: this.actor(usuarioActual).usuarioId,
      tipo: 'COMENTARIO',
      comentario: String(comentario).trim(),
    });
    return this.eventoModel.buscarPorId(eventoId);
  }

  async tablero(query = {}, usuarioActual = null) {
    const { items, totales } = await this.incidenteModel.listarTablero(
      {
        categoriaId: query.categoria_id ? Number(query.categoria_id) : null,
        prioridad: query.prioridad ? String(query.prioridad).trim() : null,
        usuarioId: this.filtroDueno(usuarioActual),
      },
      ESTADOS_TABLERO
    );

    const columnas = ESTADOS_TABLERO.map((estado) => ({
      estado,
      total: totales[estado] || 0,
      items: items.filter((item) => item.estado === estado),
    }));
    const enviados = columnas.reduce((suma, columna) => suma + columna.total, 0);
    const resueltos = totales.Resuelto || 0;

    return {
      resumen: {
        enviados_soporte: enviados,
        en_revision: totales['En revisión'] || 0,
        demorados: totales.Demorado || 0,
        resueltos,
        porcentaje_resueltos: enviados ? Math.round((resueltos / enviados) * 100) : 0,
      },
      columnas,
    };
  }

  async radar(query = {}, usuarioActual = null) {
    const items = await this.incidenteModel.listarRadar({
      categoriaId: query.categoria_id ? Number(query.categoria_id) : null,
      usuarioId: this.filtroDueno(usuarioActual),
    });

    const porPrioridad = Object.fromEntries(
      [...PRIORIDADES_VALIDAS].reverse().map((prioridad) => [prioridad, 0])
    );
    const porCategoria = new Map();
    for (const item of items) {
      porPrioridad[item.prioridad] = (porPrioridad[item.prioridad] || 0) + 1;
      const nombre = item.categoria?.nombre;
      porCategoria.set(nombre, (porCategoria.get(nombre) || 0) + 1);
    }

    return {
      total: items.length,
      items,
      resumen: {
        por_prioridad: porPrioridad,
        por_categoria: [...porCategoria.entries()]
          .map(([nombre, total]) => ({ nombre, total }))
          .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre)),
      },
    };
  }
}

export const incidentesService = new IncidentesService();
export default IncidentesService;
