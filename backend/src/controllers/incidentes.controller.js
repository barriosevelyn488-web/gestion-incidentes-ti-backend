// Autora: Evelyn Barrios
import { BaseController } from './base.controller.js';
import { incidentesService as defaultIncidentesService } from '../services/incidentes.service.js';

export class IncidentesController extends BaseController {
  constructor(incidentesService = defaultIncidentesService) {
    super();
    this.incidentesService = incidentesService;
  }

  getIncidentes = async (req, res, next) => {
    try {
      const { data, meta } = await this.incidentesService.listar(req.query, req.user);
      return this.sendSuccess(res, data, meta);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getIncidentePorId = async (req, res, next) => {
    try {
      const incidente = await this.incidentesService.obtenerPorId(req.params.id, req.user);
      return this.sendSuccess(res, incidente);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  postIncidente = async (req, res, next) => {
    try {
      const creado = await this.incidentesService.crear(req.body, req.user);
      return this.sendCreated(res, creado);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  patchEstadoIncidente = async (req, res, next) => {
    try {
      const actualizado = await this.incidentesService.cambiarEstado(req.params.id, req.body, req.user);
      return this.sendSuccess(res, actualizado);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  putIncidente = async (req, res, next) => {
    try {
      const actualizado = await this.incidentesService.actualizar(req.params.id, req.body, req.user);
      return this.sendSuccess(res, actualizado);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  deleteIncidente = async (req, res, next) => {
    try {
      const resultado = await this.incidentesService.eliminar(req.params.id, req.user);
      return this.sendSuccess(res, resultado);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getEventos = async (req, res, next) => {
    try {
      const eventos = await this.incidentesService.listarEventos(req.params.id, req.user);
      return this.sendSuccess(res, eventos);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  postComentario = async (req, res, next) => {
    try {
      const evento = await this.incidentesService.comentar(req.params.id, req.body, req.user);
      return this.sendCreated(res, evento);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getTablero = async (req, res, next) => {
    try {
      const tablero = await this.incidentesService.tablero(req.query, req.user);
      return this.sendSuccess(res, tablero);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getRadar = async (req, res, next) => {
    try {
      const radar = await this.incidentesService.radar(req.query, req.user);
      return this.sendSuccess(res, radar);
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const incidentesController = new IncidentesController();
export const getIncidentes = incidentesController.getIncidentes;
export const getIncidentePorId = incidentesController.getIncidentePorId;
export const postIncidente = incidentesController.postIncidente;
export const patchEstadoIncidente = incidentesController.patchEstadoIncidente;
export default IncidentesController;
