// Autora: Evelyn Barrios
import { BaseService } from './base.service.js';
import { categoriaModel as defaultCategoriaModel } from '../models/categoria.model.js';
import { usuarioModel as defaultUsuarioModel } from '../models/usuario.model.js';

export class CatalogosService extends BaseService {
  constructor(categoriaModel = defaultCategoriaModel, usuarioModel = defaultUsuarioModel) {
    super();
    this.categoriaModel = categoriaModel;
    this.usuarioModel = usuarioModel;
  }

  async obtenerCategorias() {
    return this.categoriaModel.listar();
  }

  async obtenerUsuarios() {
    return this.usuarioModel.listar();
  }
}

export const catalogosService = new CatalogosService();
export default CatalogosService;
