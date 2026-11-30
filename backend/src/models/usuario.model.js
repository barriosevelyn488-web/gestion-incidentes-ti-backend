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

  async buscarPorCorreo(correo) {
    const [rows] = await this.query(
      'SELECT id, nombre, correo, area, rol, password_hash FROM usuarios WHERE correo = ? LIMIT 1',
      [correo]
    );
    return rows[0] || null;
  }

  async buscarPerfilPorId(id) {
    const [rows] = await this.query(
      'SELECT id, nombre, correo, area, rol FROM usuarios WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] ? new Usuario(rows[0]).toJSON() : null;
  }

  async crear({ nombre, correo, area, passwordHash, rol = 'USUARIO' }) {
    const [result] = await this.query(
      'INSERT INTO usuarios (nombre, correo, area, password_hash, rol) VALUES (?, ?, ?, ?, ?)',
      [nombre, correo, area, passwordHash, rol]
    );
    return this.buscarPerfilPorId(result.insertId);
  }
}

export const usuarioModel = new UsuarioModel();
export default UsuarioModel;
