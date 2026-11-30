// Autora: Evelyn Barrios
import { BaseModel } from './base.model.js';
import { Usuario } from '../entities/Usuario.js';

export class UsuarioModel extends BaseModel {
  async listar() {
    const [rows] = await this.query(
      'SELECT id, nombre, correo, area FROM usuarios ORDER BY id ASC'
    );
    return rows.map((row) => new Usuario(row).toJSON());
  }

  async buscarPorId(id) {
    const [rows] = await this.query(
      'SELECT id, nombre, correo, area FROM usuarios WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] ? new Usuario(rows[0]).toJSON() : null;
  }
}

export const usuarioModel = new UsuarioModel();
export default UsuarioModel;
