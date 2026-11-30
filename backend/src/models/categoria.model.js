// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';
import { Categoria } from '../entities/Categoria.js';

export class CategoriaModel extends BaseModel {
  async listar() {
    const [rows] = await this.query(
      'SELECT id, nombre, descripcion FROM categorias ORDER BY id ASC'
    );
    return rows.map((row) => new Categoria(row).toJSON());
  }

  async buscarPorId(id) {
    const [rows] = await this.query(
      'SELECT id, nombre, descripcion FROM categorias WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] ? new Categoria(rows[0]).toJSON() : null;
  }
}

export const categoriaModel = new CategoriaModel();
export const listarCategorias = () => categoriaModel.listar();
export const buscarCategoriaPorId = (id) => categoriaModel.buscarPorId(id);
export default CategoriaModel;
