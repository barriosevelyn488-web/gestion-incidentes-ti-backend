// [Majo · Asistente · Pregunta general sin incidente]
import { BaseController } from './base.controller.js';
import { asistenteGeneralService as defaultService } from '../services/asistenteGeneral.service.js';

export class AsistenteGeneralController extends BaseController {
  constructor(servicio = defaultService) {
    super();
    this.servicio = servicio;
  }

  postPregunta = async (req, res, next) => {
    try {
      return this.sendSuccess(res, await this.servicio.preguntar(req.body.pregunta));
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const asistenteGeneralController = new AsistenteGeneralController();
export default AsistenteGeneralController;
