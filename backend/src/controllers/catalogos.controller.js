// Autora: Evelyn Barrios
import { BaseController } from './base.controller.js';
import { catalogosService as defaultCatalogosService } from '../services/catalogos.service.js';

export class CatalogosController extends BaseController {
  constructor(catalogosService = defaultCatalogosService) {
    super();
    this.catalogosService = catalogosService;
  }

  getCategorias = async (req, res, next) => {
    try {
      const categorias = await this.catalogosService.obtenerCategorias();
      return this.sendSuccess(res, categorias);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getUsuarios = async (req, res, next) => {
    try {
      const usuarios = await this.catalogosService.obtenerUsuarios();
      return this.sendSuccess(res, usuarios);
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const catalogosController = new CatalogosController();
export const getCategorias = catalogosController.getCategorias;
export const getUsuarios = catalogosController.getUsuarios;
export default CatalogosController;
