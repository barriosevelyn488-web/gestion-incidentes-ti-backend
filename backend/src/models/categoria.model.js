// [Evelyn · T15 · SQL de categorías (patrón Repository)]
import { pool } from '../config/db.js';

export async function listarCategorias() {
  const [rows] = await pool.query(
    'SELECT id, nombre, descripcion FROM categorias ORDER BY id ASC',
  );
  return rows;
}

export async function buscarCategoriaPorId(id) {
  const [rows] = await pool.query(
    'SELECT id, nombre, descripcion FROM categorias WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] || null;
}
