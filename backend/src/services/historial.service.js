// Autora: Evelyn Barrios
import { BaseService } from './base.service.js';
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

  async listarPorIncidente(incidenteId) {
    const idNum = Number(incidenteId);
    const incidente = await this.incidenteModel.buscarPorId(idNum);
    if (!incidente) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un incidente con id ${idNum}`);
    }
    return this.consultaModel.listarPorIncidente(idNum);
  }

  async obtenerConsulta(consultaId) {
    const consulta = await this.consultaModel.obtenerPorId(Number(consultaId));
    if (!consulta) {
      throw this.crearError(404, 'NOT_FOUND', `No existe una consulta IA con id ${consultaId}`);
    }
    return consulta;
  }

  async registrarCalificacion(respuestaId, { puntuacion, comentario }) {
    const idNum = Number(respuestaId);

    const existe = await this.calificacionModel.existeRespuesta(idNum);
    if (!existe) {
      throw this.crearError(404, 'NOT_FOUND', `No existe una respuesta IA con id ${idNum}`);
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
