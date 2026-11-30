// Autora: Evelyn Barrios
import { BaseController } from './base.controller.js';
import { asistenciaService as defaultAsistenciaService } from '../services/asistencia.service.js';

export class AsistenciaController extends BaseController {
  constructor(asistenciaService = defaultAsistenciaService) {
    super();
    this.asistenciaService = asistenciaService;
  }

  postAsistencia = async (req, res, next) => {
    try {
      const resultado = await this.asistenciaService.solicitarAsistencia(
        req.params.id,
        req.body,
        req.user
      );
      return this.sendCreated(res, resultado);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  postReindexar = async (req, res, next) => {
    try {
      const resultado = await this.asistenciaService.reindexarConocimiento();
      return this.sendSuccess(res, resultado);
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const asistenciaController = new AsistenciaController();
export const postAsistencia = asistenciaController.postAsistencia;
export const postReindexar = asistenciaController.postReindexar;
export default AsistenciaController;
