// [Majo · T31 · Controlador de analítica: Ind 3, 5 y 6]
import { BaseController } from './base.controller.js';
import { tendenciasService as servicioTendencias } from '../services/tendencias.service.js';

export class TendenciasController extends BaseController {
  constructor(tendenciasService = servicioTendencias) {
    super();
    this.tendenciasService = tendenciasService;
  }

  getTendencia = async (req, res, next) => {
    try {
      const granularidad = req.query.granularidad || 'semana';
      const data = await this.tendenciasService.tendencia(req.filtrosAnalitica, granularidad);
      return this.sendSuccess(res, data);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getTiempoResolucion = async (req, res, next) => {
    try {
      const data = await this.tendenciasService.tiempoResolucion(req.filtrosAnalitica);
      return this.sendSuccess(res, data);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getCategoriaRecurrente = async (req, res, next) => {
    try {
      const data = await this.tendenciasService.categoriaRecurrente(req.filtrosAnalitica);
      return this.sendSuccess(res, data);
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const tendenciasController = new TendenciasController();
export default TendenciasController;
