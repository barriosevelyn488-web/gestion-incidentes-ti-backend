// [Evelyn · T15 · SQL de usuarios (patrón Repository)]
import { pool } from '../config/db.js';

export async function listarUsuarios() {
  const [rows] = await pool.query(
    'SELECT id, nombre, correo, area FROM usuarios ORDER BY nombre ASC',
  );
  return rows;
}

export async function buscarUsuarioPorId(id) {
  const [rows] = await pool.query(
    'SELECT id, nombre, correo, area FROM usuarios WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] || null;
}
