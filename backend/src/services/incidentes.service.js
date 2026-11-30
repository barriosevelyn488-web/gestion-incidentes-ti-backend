// Autora: Evelyn Barrios
import { BaseService } from './base.service.js';
import { config } from '../config/config.js';
import { incidenteModel as defaultIncidenteModel } from '../models/incidente.model.js';
import { categoriaModel as defaultCategoriaModel } from '../models/categoria.model.js';
import { usuarioModel as defaultUsuarioModel } from '../models/usuario.model.js';
import { construirMetaPaginacion, parsearPaginacion } from '../utils/paginacion.js';

export class IncidentesService extends BaseService {
  constructor(
    incidenteModel = defaultIncidenteModel,
    categoriaModel = defaultCategoriaModel,
    usuarioModel = defaultUsuarioModel
  ) {
    super();
    this.incidenteModel = incidenteModel;
    this.categoriaModel = categoriaModel;
    this.usuarioModel = usuarioModel;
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
      usuarioId:
        config.auth.enabled && usuarioActual?.rol === 'USUARIO' ? Number(usuarioActual.id) : null,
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

  async crear(body, usuarioActual = null) {
    const categoriaId = Number(body.categoria_id);
    const usuarioId =
      config.auth.enabled && usuarioActual?.rol === 'USUARIO'
        ? Number(usuarioActual.id)
        : Number(body.usuario_id);

    const categoria = await this.categoriaModel.buscarPorId(categoriaId);
    if (!categoria) {
      throw this.crearError(422, 'INVALID_REFERENCE', `No existe la categoría con id ${categoriaId}`, [
        { field: 'categoria_id', message: 'La categoría indicada no existe' },
      ]);
    }

    const usuario = await this.usuarioModel.buscarPorId(usuarioId);
    if (!usuario) {
      throw this.crearError(422, 'INVALID_REFERENCE', `No existe el usuario con id ${usuarioId}`, [
        { field: 'usuario_id', message: 'El usuario indicado no existe' },
      ]);
    }

    const nuevoId = await this.incidenteModel.crear({
      titulo: String(body.titulo).trim(),
      descripcion: String(body.descripcion).trim(),
      categoriaId,
      prioridad: body.prioridad || 'Media',
      estado: body.estado || 'Abierto',
      usuarioId,
    });

    return this.incidenteModel.buscarPorId(nuevoId);
  }

  async cambiarEstado(id, nuevoEstado) {
    const incidenteId = Number(id);
    const actual = await this.incidenteModel.buscarPorId(incidenteId);
    if (!actual) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un incidente con id ${incidenteId}`);
    }

    await this.incidenteModel.actualizarEstado(incidenteId, nuevoEstado);
    return this.incidenteModel.buscarPorId(incidenteId);
  }
}

export const incidentesService = new IncidentesService();
export default IncidentesService;
