// [Evelyn · T14·T15 · Reglas de negocio de incidentes (FKs existentes y fechas coherentes)]
import { buscarCategoriaPorId } from '../models/categoria.model.js';
import { buscarUsuarioPorId } from '../models/usuario.model.js';
import {
  actualizarEstadoIncidente,
  buscarIncidentePorId,
  insertarIncidente,
  listarIncidentesConConteo,
} from '../models/incidente.model.js';
import { AppError } from '../utils/AppError.js';
import { construirMetaPaginacion, parsearPaginacion } from '../utils/paginacion.js';

export async function listarIncidentes(query = {}) {
  if (query.fecha_inicio && query.fecha_fin && query.fecha_inicio > query.fecha_fin) {
    throw new AppError(400, 'VALIDATION_ERROR', 'fecha_inicio no puede ser mayor que fecha_fin', [
      { field: 'fecha_inicio', message: 'fecha_inicio no puede ser mayor que fecha_fin' },
    ]);
  }

  const paginacion = parsearPaginacion(query);
  const filtros = {
    categoriaId: query.categoria_id ? Number(query.categoria_id) : null,
    prioridad: query.prioridad ? String(query.prioridad).trim() : null,
    estado: query.estado ? String(query.estado).trim() : null,
    fechaInicio: query.fecha_inicio ? String(query.fecha_inicio).trim() : null,
    fechaFin: query.fecha_fin ? String(query.fecha_fin).trim() : null,
    q: query.q ? String(query.q).trim() : null,
  };

  const { items, total } = await listarIncidentesConConteo(filtros, paginacion);
  const meta = construirMetaPaginacion(paginacion.page, paginacion.limit, total);
  return { data: items, meta };
}

export async function obtenerDetalleIncidente(id) {
  const incidente = await buscarIncidentePorId(id);
  if (!incidente) {
    throw new AppError(404, 'NOT_FOUND', `No se encontró el incidente #${id}`);
  }
  return incidente;
}

export async function registrarIncidente(datos) {
  const [categoria, usuario] = await Promise.all([
    buscarCategoriaPorId(datos.categoria_id),
    buscarUsuarioPorId(datos.usuario_id),
  ]);

  if (!categoria) {
    throw new AppError(422, 'INVALID_REFERENCE', `La categoría #${datos.categoria_id} no existe`, [
      { field: 'categoria_id', message: 'Categoría inexistente' },
    ]);
  }

  if (!usuario) {
    throw new AppError(422, 'INVALID_REFERENCE', `El usuario #${datos.usuario_id} no existe`, [
      { field: 'usuario_id', message: 'Usuario inexistente' },
    ]);
  }

  const nuevoId = await insertarIncidente({
    titulo: datos.titulo,
    descripcion: datos.descripcion,
    categoriaId: datos.categoria_id,
    prioridad: datos.prioridad,
    estado: datos.estado || 'Abierto',
    usuarioId: datos.usuario_id,
  });

  return buscarIncidentePorId(nuevoId);
}

export async function cambiarEstadoIncidente(id, nuevoEstado) {
  const existente = await buscarIncidentePorId(id);
  if (!existente) {
    throw new AppError(404, 'NOT_FOUND', `No se encontró el incidente #${id}`);
  }

  await actualizarEstadoIncidente(id, nuevoEstado);
  return buscarIncidentePorId(id);
}
