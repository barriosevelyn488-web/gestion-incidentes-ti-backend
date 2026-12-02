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
    // SELECT * para leer `activo` cuando la migración 06 ya está aplicada sin romper bases anteriores.
    const [rows] = await this.query('SELECT * FROM usuarios WHERE correo = ? LIMIT 1', [correo]);
    return rows[0] || null;
  }

  aJsonAdmin(row) {
    return {
      id: row.id,
      nombre: row.nombre,
      correo: row.correo,
      area: row.area,
      rol: row.rol,
      activo: Boolean(Number(row.activo)),
      total_incidentes: Number(row.total_incidentes || 0),
    };
  }

  /** Listado del panel admin con filtros q (nombre/correo/área), rol y activo. */
  async listarAdmin({ q = null, rol = null, activo = null } = {}) {
    const condiciones = [];
    const params = [];
    if (q) {
      condiciones.push('(u.nombre LIKE ? OR u.correo LIKE ? OR u.area LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    if (rol) {
      condiciones.push('u.rol = ?');
      params.push(rol);
    }
    if (activo !== null) {
      condiciones.push('u.activo = ?');
      params.push(activo ? 1 : 0);
    }
    const whereSql = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    const [rows] = await this.query(
      `SELECT u.id, u.nombre, u.correo, u.area, u.rol, u.activo,
         (SELECT COUNT(*) FROM incidentes i WHERE i.usuario_id = u.id) AS total_incidentes
       FROM usuarios u
       ${whereSql}
       ORDER BY u.id ASC`,
      params
    );
    return rows.map((row) => this.aJsonAdmin(row));
  }

  async buscarAdminPorId(id) {
    const [rows] = await this.query(
      `SELECT u.id, u.nombre, u.correo, u.area, u.rol, u.activo,
         (SELECT COUNT(*) FROM incidentes i WHERE i.usuario_id = u.id) AS total_incidentes
       FROM usuarios u
       WHERE u.id = ?
       LIMIT 1`,
      [id]
    );
    return rows[0] ? this.aJsonAdmin(rows[0]) : null;
  }

  async eliminar(id) {
    await this.query('DELETE FROM usuarios WHERE id = ?', [id]);
  }

  /** Edita solo los campos presentes: nombre, area, rol, activo, passwordHash. */
  async actualizar(id, campos) {
    const columnas = {
      nombre: 'nombre',
      area: 'area',
      rol: 'rol',
      activo: 'activo',
      passwordHash: 'password_hash',
    };
    const sets = [];
    const params = [];
    for (const [clave, columna] of Object.entries(columnas)) {
      if (campos[clave] !== undefined) {
        sets.push(`${columna} = ?`);
        params.push(clave === 'activo' ? (campos[clave] ? 1 : 0) : campos[clave]);
      }
    }
    if (sets.length === 0) return;
    await this.query(`UPDATE usuarios SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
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
