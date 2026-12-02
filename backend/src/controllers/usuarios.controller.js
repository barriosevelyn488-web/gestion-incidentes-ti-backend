// Autora: Evelyn Barrios
import { BaseController } from './base.controller.js';
import { usuariosService as defaultUsuariosService } from '../services/usuarios.service.js';

export class UsuariosController extends BaseController {
  constructor(usuariosService = defaultUsuariosService) {
    super();
    this.usuariosService = usuariosService;
  }

  getUsuarios = async (req, res, next) => {
    try {
      const usuarios = await this.usuariosService.listar(req.query);
      return this.sendSuccess(res, usuarios);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  postUsuario = async (req, res, next) => {
    try {
      const creado = await this.usuariosService.crear(req.body);
      return this.sendCreated(res, creado);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  patchUsuario = async (req, res, next) => {
    try {
      const actualizado = await this.usuariosService.actualizar(req.params.id, req.body, req.user);
      return this.sendSuccess(res, actualizado);
    } catch (error) {
      this.handleError(next, error);
    }
  };

  deleteUsuario = async (req, res, next) => {
    try {
      const resultado = await this.usuariosService.eliminar(req.params.id, req.user);
      return this.sendSuccess(res, resultado);
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const usuariosController = new UsuariosController();
export default UsuariosController;
