// Autora: Evelyn Barrios
import { BaseController } from './base.controller.js';
import { analiticaService as defaultAnaliticaService } from '../services/analitica.service.js';

export class AnaliticaController extends BaseController {
  constructor(analiticaService = defaultAnaliticaService) {
    super();
    this.analiticaService = analiticaService;
  }

  getPorPeriodo = async (req, res, next) => {
    try {
      const { data, meta } = await this.analiticaService.porPeriodo(req.query);
      return this.sendSuccess(res, data, meta);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getPorCategoria = async (req, res, next) => {
    try {
      const data = await this.analiticaService.porCategoria(req.query);
      return this.sendSuccess(res, data);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getTasaResolucion = async (req, res, next) => {
    try {
      const data = await this.analiticaService.tasaResolucion(req.query);
      return this.sendSuccess(res, data);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getPorPrioridad = async (req, res, next) => {
    try {
      const data = await this.analiticaService.porPrioridad(req.query);
      return this.sendSuccess(res, data);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getResumen = async (req, res, next) => {
    try {
      const data = await this.analiticaService.resumen(req.query);
      return this.sendSuccess(res, data);
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const analiticaController = new AnaliticaController();
export const getPorPeriodo = analiticaController.getPorPeriodo;
export const getPorCategoria = analiticaController.getPorCategoria;
export const getTasaResolucion = analiticaController.getTasaResolucion;
export const getPorPrioridad = analiticaController.getPorPrioridad;
export const getResumen = analiticaController.getResumen;
export default AnaliticaController;
