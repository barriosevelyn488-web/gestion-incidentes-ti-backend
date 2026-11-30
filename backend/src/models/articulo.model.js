// [Majo · T16·T19 · SQL parametrizado de la base de conocimiento (patrón Repository)]
import { BaseModel } from './base.model.js';
import { Articulo } from '../entities/Articulo.js';

const SELECT_ARTICULO = `
  SELECT
    a.id, a.titulo, a.problema, a.sintomas, a.causa, a.solucion,
    a.categoria_id, c.nombre AS categoria_nombre,
    a.fecha_publicacion, a.estado, a.verificado, a.indexado_en
  FROM articulos_conocimiento a
  LEFT JOIN categorias c ON c.id = a.categoria_id
`;

const COLUMNAS_BUSQUEDA = ['a.titulo', 'a.problema', 'a.sintomas', 'a.causa', 'a.solucion'];

export class ArticuloModel extends BaseModel {
  async listar(filtros = {}) {
    const { where, params } = this.armarWhere(filtros);
    const [filas] = await this.query(`${SELECT_ARTICULO} ${where} ORDER BY a.id ASC`, params);
    return filas.map((fila) => new Articulo(fila));
  }

  async buscarPorId(id) {
    const [filas] = await this.query(`${SELECT_ARTICULO} WHERE a.id = ? LIMIT 1`, [id]);
    return filas[0] ? new Articulo(filas[0]) : null;
  }

  async insertar(articulo) {
    const [resultado] = await this.query(
      `INSERT INTO articulos_conocimiento
         (titulo, problema, sintomas, causa, solucion, categoria_id, estado, verificado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      this.valores(articulo),
    );
    return resultado.insertId;
  }

  async actualizar(id, articulo) {
    await this.query(
      `UPDATE articulos_conocimiento
       SET titulo = ?, problema = ?, sintomas = ?, causa = ?, solucion = ?,
           categoria_id = ?, estado = ?, verificado = ?
       WHERE id = ?`,
      [...this.valores(articulo), id],
    );
  }

  async actualizarEstado(id, { estado, verificado }) {
    await this.query('UPDATE articulos_conocimiento SET estado = ?, verificado = ? WHERE id = ?', [
      estado,
      verificado ? 1 : 0,
      id,
    ]);
  }

  // actualizado_en = actualizado_en: sincronizar no cuenta como editar el artículo.
  async guardarIndexadoEn(id, indexado) {
    await this.query(
      `UPDATE articulos_conocimiento
       SET indexado_en = IF(?, NOW(), NULL), actualizado_en = actualizado_en
       WHERE id = ?`,
      [indexado ? 1 : 0, id],
    );
  }

  armarWhere({ estado, verificado, categoriaId, q } = {}) {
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
      condiciones.push(`(${COLUMNAS_BUSQUEDA.map((columna) => `${columna} LIKE ?`).join(' OR ')})`);
      params.push(...COLUMNAS_BUSQUEDA.map(() => this.patronContiene(q)));
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    return { where, params };
  }

  // Escapa los comodines de LIKE para que "%" o "_" se busquen como texto.
  patronContiene(texto) {
    return `%${texto.replace(/[\\%_]/g, '\\$&')}%`;
  }

  // Mismo orden de columnas en el INSERT y en el UPDATE.
  valores(articulo) {
    return [
      articulo.titulo,
      articulo.problema,
      articulo.sintomas,
      articulo.causa,
      articulo.solucion,
      articulo.categoriaId,
      articulo.estado,
      articulo.verificado ? 1 : 0,
    ];
  }
}

export const articuloModel = new ArticuloModel();
export default ArticuloModel;
