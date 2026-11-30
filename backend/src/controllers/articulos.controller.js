// [Majo · T16·T19 · Controlador REST de la base de conocimiento (RF02/RF03)]
import { BaseController } from './base.controller.js';
import { articulosService as servicioArticulos } from '../services/articulos.service.js';

export class ArticulosController extends BaseController {
  constructor(articulosService = servicioArticulos) {
    super();
    this.articulosService = articulosService;
  }

  getArticulos = async (req, res, next) => {
    try {
      return this.sendSuccess(res, await this.articulosService.listar(req.query));
    } catch (error) {
      this.handleError(next, error);
    }
  };

  getArticuloPorId = async (req, res, next) => {
    try {
      const articulo = await this.articulosService.obtenerPorId(Number(req.params.id));
      return this.sendSuccess(res, articulo);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  postArticulo = async (req, res, next) => {
    try {
      const { articulo, indexacion } = await this.articulosService.crear(req.body);
      return this.sendCreated(res, articulo, { indexacion });
    } catch (error) {
      this.handleError(next, error);
    }
  };

  putArticulo = async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const { articulo, indexacion } = await this.articulosService.editar(id, req.body);
      return this.sendSuccess(res, articulo, { indexacion });
    } catch (error) {
      this.handleError(next, error);
    }
  };

  patchEstadoArticulo = async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const { articulo, indexacion } = await this.articulosService.cambiarEstado(id, req.body);
      return this.sendSuccess(res, articulo, { indexacion });
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const articulosController = new ArticulosController();
export default ArticulosController;
