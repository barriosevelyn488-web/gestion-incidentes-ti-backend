// Autora: Evelyn Barrios
import { BaseService } from './base.service.js';
import { config } from '../config/config.js';
import { calificacionModel as defaultCalificacionModel } from '../models/calificacion.model.js';
import { consultaModel as defaultConsultaModel } from '../models/consulta.model.js';
import { incidenteModel as defaultIncidenteModel } from '../models/incidente.model.js';

export class HistorialService extends BaseService {
  constructor(
    incidenteModel = defaultIncidenteModel,
    consultaModel = defaultConsultaModel,
    calificacionModel = defaultCalificacionModel
  ) {
    super();
    this.incidenteModel = incidenteModel;
    this.consultaModel = consultaModel;
    this.calificacionModel = calificacionModel;
  }

  /** Consultas al asistente de todos los tickets: USUARIO ve las suyas; ADMIN, todas. */
  async listarHistorial(query = {}, usuarioActual = null) {
    const limite = Math.min(Math.max(Number(query.limit) || 50, 1), 100);
    const usuarioId =
      config.auth.enabled && usuarioActual?.rol === 'USUARIO' ? Number(usuarioActual.id) : null;
    return this.consultaModel.listarHistorial({ usuarioId, limit: limite });
  }

  async listarPorIncidente(incidenteId, usuarioActual = null) {
    const idNum = Number(incidenteId);
    const incidente = await this.incidenteModel.buscarPorId(idNum);
    if (!incidente) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un incidente con id ${idNum}`);
    }
    if (
      config.auth.enabled &&
      usuarioActual?.rol === 'USUARIO' &&
      Number(incidente.usuario?.id) !== Number(usuarioActual.id)
    ) {
      throw this.crearError(403, 'FORBIDDEN', 'Solo puedes ver el historial de tus propios incidentes');
    }
    return this.consultaModel.listarPorIncidente(idNum);
  }

  async obtenerConsulta(consultaId, usuarioActual = null) {
    const consulta = await this.consultaModel.obtenerPorId(Number(consultaId));
    if (!consulta) {
      throw this.crearError(404, 'NOT_FOUND', `No existe una consulta IA con id ${consultaId}`);
    }
    if (config.auth.enabled && usuarioActual?.rol === 'USUARIO') {
      const incidente = await this.incidenteModel.buscarPorId(Number(consulta.incidente_id));
      if (!incidente || Number(incidente.usuario?.id) !== Number(usuarioActual.id)) {
        throw this.crearError(403, 'FORBIDDEN', 'No tienes permiso para ver esta consulta');
      }
    }
    return consulta;
  }

  async registrarCalificacion(respuestaId, { puntuacion, comentario }, usuarioActual = null) {
    const idNum = Number(respuestaId);

    const existe = await this.calificacionModel.existeRespuesta(idNum);
    if (!existe) {
      throw this.crearError(404, 'NOT_FOUND', `No existe una respuesta IA con id ${idNum}`);
    }

    if (config.auth.enabled && usuarioActual?.rol === 'USUARIO') {
      const propietarioId = await this.calificacionModel.obtenerPropietarioRespuesta(idNum);
      if (propietarioId !== Number(usuarioActual.id)) {
        throw this.crearError(403, 'FORBIDDEN', 'Solo puedes calificar respuestas de tus propios incidentes');
      }
    }

    const previa = await this.calificacionModel.buscarPorRespuestaId(idNum);
    if (previa) {
      throw this.crearError(409, 'CONFLICT', 'Esta respuesta ya cuenta con una calificación registrada');
    }

    return this.calificacionModel.crear({
      respuestaId: idNum,
      puntuacion: Number(puntuacion),
      comentario: comentario !== undefined ? String(comentario).trim() || null : null,
    });
  }
}

export const historialService = new HistorialService();
export default HistorialService;
