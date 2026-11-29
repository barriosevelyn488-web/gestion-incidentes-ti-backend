// [Majo · T16 · SQL parametrizado de la base de conocimiento (patrón Repository)]
import { pool } from '../config/db.js';

const SELECT_ARTICULO = `
  SELECT
    a.id, a.titulo, a.problema, a.sintomas, a.causa, a.solucion,
    a.categoria_id, c.nombre AS categoria_nombre,
    a.fecha_publicacion, a.estado, a.verificado, a.indexado_en
  FROM articulos_conocimiento a
  LEFT JOIN categorias c ON c.id = a.categoria_id
`;

const formatearFechaIso = (valor) => (valor ? String(valor).replace(' ', 'T') : null);

function mapearArticulo(fila) {
  return {
    id: fila.id,
    titulo: fila.titulo,
    problema: fila.problema,
    sintomas: fila.sintomas,
    causa: fila.causa,
    solucion: fila.solucion,
    categoria: fila.categoria_id
      ? { id: fila.categoria_id, nombre: fila.categoria_nombre }
      : null,
    fecha_publicacion: formatearFechaIso(fila.fecha_publicacion),
    estado: fila.estado,
    verificado: Boolean(fila.verificado),
    indexado_en: formatearFechaIso(fila.indexado_en),
  };
}

// Escapa los comodines de LIKE para que "%" o "_" se busquen como texto.
const patronContiene = (texto) => `%${texto.replace(/[\\%_]/g, '\\$&')}%`;

export async function listarArticulos({ estado, verificado, categoriaId, q } = {}) {
  const condiciones = [];
  const params = [];

  if (estado) {
    condiciones.push('a.estado = ?');
    params.push(estado);
  }
  if (verificado !== undefined) {
    condiciones.push('a.verificado = ?');
    params.push(verificado ? 1 : 0);
  }
  if (categoriaId) {
    condiciones.push('a.categoria_id = ?');
    params.push(categoriaId);
  }
  if (q) {
    const columnas = ['a.titulo', 'a.problema', 'a.sintomas', 'a.causa', 'a.solucion'];
    condiciones.push(`(${columnas.map((columna) => `${columna} LIKE ?`).join(' OR ')})`);
    params.push(...columnas.map(() => patronContiene(q)));
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
  const [filas] = await pool.query(`${SELECT_ARTICULO} ${where} ORDER BY a.id ASC`, params);
  return filas.map(mapearArticulo);
}

export async function buscarArticuloPorId(id) {
  const [filas] = await pool.query(`${SELECT_ARTICULO} WHERE a.id = ? LIMIT 1`, [id]);
  return filas[0] ? mapearArticulo(filas[0]) : null;
}

// Mismo orden de columnas en el INSERT y en el UPDATE.
const valoresArticulo = (articulo) => [
  articulo.titulo,
  articulo.problema,
  articulo.sintomas,
  articulo.causa,
  articulo.solucion,
  articulo.categoriaId,
  articulo.estado,
  articulo.verificado ? 1 : 0,
];

export async function insertarArticulo(articulo) {
  const [resultado] = await pool.query(
    `INSERT INTO articulos_conocimiento
       (titulo, problema, sintomas, causa, solucion, categoria_id, estado, verificado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    valoresArticulo(articulo),
  );
  return resultado.insertId;
}

export async function actualizarArticulo(id, articulo) {
  await pool.query(
    `UPDATE articulos_conocimiento
     SET titulo = ?, problema = ?, sintomas = ?, causa = ?, solucion = ?,
         categoria_id = ?, estado = ?, verificado = ?
     WHERE id = ?`,
    [...valoresArticulo(articulo), id],
  );
}

export async function actualizarEstadoArticulo(id, { estado, verificado }) {
  await pool.query(
    'UPDATE articulos_conocimiento SET estado = ?, verificado = ? WHERE id = ?',
    [estado, verificado ? 1 : 0, id],
  );
}

// actualizado_en = actualizado_en: sincronizar no cuenta como editar el artículo.
export async function guardarIndexadoEn(id, indexado) {
  await pool.query(
    `UPDATE articulos_conocimiento
     SET indexado_en = IF(?, NOW(), NULL), actualizado_en = actualizado_en
     WHERE id = ?`,
    [indexado ? 1 : 0, id],
  );
}
