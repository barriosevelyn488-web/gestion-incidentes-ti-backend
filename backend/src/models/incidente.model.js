// [Evelyn · T14·T15 · SQL parametrizado de incidentes (filtros, paginación, detalle, crear y estado)]
import { pool } from '../config/db.js';

function formatearFechaIso(valor) {
  if (!valor) return null;
  return String(valor).replace(' ', 'T');
}

function mapearIncidente(row) {
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion,
    categoria: {
      id: row.categoria_id,
      nombre: row.categoria_nombre,
    },
    prioridad: row.prioridad,
    estado: row.estado,
    fecha_creacion: formatearFechaIso(row.fecha_creacion),
    fecha_resolucion: formatearFechaIso(row.fecha_resolucion),
    usuario: {
      id: row.usuario_id,
      nombre: row.usuario_nombre,
      area: row.usuario_area,
    },
  };
}

function construirCondicionesFiltro(filtros = {}) {
  const condiciones = [];
  const params = [];

  if (filtros.categoriaId) {
    condiciones.push('i.categoria_id = ?');
    params.push(filtros.categoriaId);
  }
  if (filtros.prioridad) {
    condiciones.push('i.prioridad = ?');
    params.push(filtros.prioridad);
  }
  if (filtros.estado) {
    condiciones.push('i.estado = ?');
    params.push(filtros.estado);
  }
  if (filtros.fechaInicio) {
    condiciones.push('i.fecha_creacion >= ?');
    params.push(`${filtros.fechaInicio} 00:00:00`);
  }
  if (filtros.fechaFin) {
    condiciones.push('i.fecha_creacion < DATE_ADD(?, INTERVAL 1 DAY)');
    params.push(filtros.fechaFin);
  }
  if (filtros.q) {
    condiciones.push('(i.titulo LIKE ? OR i.descripcion LIKE ?)');
    const patron = `%${filtros.q}%`;
    params.push(patron, patron);
  }

  const whereSql = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { whereSql, params };
}

export async function listarIncidentesConConteo(filtros, { limit, offset }) {
  const { whereSql, params } = construirCondicionesFiltro(filtros);

  const sqlConteo = `
    SELECT COUNT(*) AS total
    FROM incidentes i
    ${whereSql}
  `;
  const [conteoRows] = await pool.query(sqlConteo, params);
  const total = Number(conteoRows[0]?.total || 0);

  const sqlListado = `
    SELECT
      i.id,
      i.titulo,
      i.descripcion,
      i.categoria_id,
      c.nombre AS categoria_nombre,
      i.prioridad,
      i.estado,
      i.fecha_creacion,
      i.fecha_resolucion,
      i.usuario_id,
      u.nombre AS usuario_nombre,
      u.area   AS usuario_area
    FROM incidentes i
    INNER JOIN categorias c ON c.id = i.categoria_id
    INNER JOIN usuarios u   ON u.id = i.usuario_id
    ${whereSql}
    ORDER BY i.fecha_creacion DESC, i.id DESC
    LIMIT ? OFFSET ?
  `;

  const [rows] = await pool.query(sqlListado, [...params, limit, offset]);
  return {
    items: rows.map(mapearIncidente),
    total,
  };
}

export async function buscarIncidentePorId(id) {
  const sql = `
    SELECT
      i.id,
      i.titulo,
      i.descripcion,
      i.categoria_id,
      c.nombre AS categoria_nombre,
      i.prioridad,
      i.estado,
      i.fecha_creacion,
      i.fecha_resolucion,
      i.usuario_id,
      u.nombre AS usuario_nombre,
      u.area   AS usuario_area
    FROM incidentes i
    INNER JOIN categorias c ON c.id = i.categoria_id
    INNER JOIN usuarios u   ON u.id = i.usuario_id
    WHERE i.id = ?
    LIMIT 1
  `;
  const [rows] = await pool.query(sql, [id]);
  return rows[0] ? mapearIncidente(rows[0]) : null;
}

export async function insertarIncidente({
  titulo,
  descripcion,
  categoriaId,
  prioridad,
  estado,
  usuarioId,
}) {
  const resueltoAlCrear = estado === 'Resuelto' || estado === 'Cerrado';
  const sql = resueltoAlCrear
    ? `INSERT INTO incidentes
         (titulo, descripcion, categoria_id, prioridad, estado, fecha_resolucion, usuario_id)
       VALUES (?, ?, ?, ?, ?, NOW(), ?)`
    : `INSERT INTO incidentes
         (titulo, descripcion, categoria_id, prioridad, estado, fecha_resolucion, usuario_id)
       VALUES (?, ?, ?, ?, ?, NULL, ?)`;

  const [result] = await pool.query(sql, [
    titulo,
    descripcion,
    categoriaId,
    prioridad,
    estado,
    usuarioId,
  ]);
  return result.insertId;
}

export async function actualizarEstadoIncidente(id, nuevoEstado) {
  const esResuelto = nuevoEstado === 'Resuelto' || nuevoEstado === 'Cerrado';
  // Respeta el CHECK de coherencia: conserva fecha_resolucion previa o asigna NOW(); al reabrir pone NULL
  const sql = esResuelto
    ? `UPDATE incidentes
       SET estado = ?, fecha_resolucion = COALESCE(fecha_resolucion, NOW())
       WHERE id = ?`
    : `UPDATE incidentes
       SET estado = ?, fecha_resolucion = NULL
       WHERE id = ?`;

  await pool.query(sql, [nuevoEstado, id]);
}
