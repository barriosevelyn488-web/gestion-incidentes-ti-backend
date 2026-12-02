// Autora: Evelyn Barrios
import { BaseController } from './base.controller.js';
import { historialService as defaultHistorialService } from '../services/historial.service.js';

export class HistorialController extends BaseController {
  constructor(historialService = defaultHistorialService) {
    super();
    this.historialService = historialService;
  }

  getHistorial = async (req, res, next) => {
    try {
      const lista = await this.historialService.listarHistorial(req.query, req.user);
      return this.sendSuccess(res, lista);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getHistorialIncidente = async (req, res, next) => {
    try {
      const lista = await this.historialService.listarPorIncidente(req.params.id, req.user);
      return this.sendSuccess(res, lista);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getDetalleConsulta = async (req, res, next) => {
    try {
      const consulta = await this.historialService.obtenerConsulta(req.params.id, req.user);
      return this.sendSuccess(res, consulta);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  postCalificacion = async (req, res, next) => {
    try {
      const creada = await this.historialService.registrarCalificacion(req.params.id, req.body, req.user);
      return this.sendCreated(res, creada);
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const historialController = new HistorialController();
export const getHistorialIncidente = historialController.getHistorialIncidente;
export const getDetalleConsulta = historialController.getDetalleConsulta;
export const postCalificacion = historialController.postCalificacion;
export default HistorialController;
