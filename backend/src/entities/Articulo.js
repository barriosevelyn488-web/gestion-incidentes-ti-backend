// [Majo · RF02/RF03 · Entidad de la base de conocimiento]
import { BaseEntity } from './BaseEntity.js';

export class Articulo extends BaseEntity {
  // Recibe una fila de articulos_conocimiento unida con el nombre de su categoría.
  constructor(fila = {}) {
    super();
    this.id = fila.id;
    this.titulo = fila.titulo;
    this.problema = fila.problema;
    this.sintomas = fila.sintomas;
    this.causa = fila.causa;
    this.solucion = fila.solucion;
    this.categoria = fila.categoria_id
      ? { id: fila.categoria_id, nombre: fila.categoria_nombre }
      : null;
    this.fecha_publicacion = this.formatearFecha(fila.fecha_publicacion);
    this.estado = fila.estado;
    this.verificado = Boolean(fila.verificado);
    this.indexado_en = this.formatearFecha(fila.indexado_en);
  }

  // Solo lo Activo y verificado puede ser fuente del asistente.
  esIndexable() {
    return this.estado === 'Activo' && this.verificado;
  }

  // Forma que espera el Flujo 1 (docs/CONTRATOS_N8N.md).
  paraN8n() {
    return {
      id: this.id,
      titulo: this.titulo,
      problema: this.problema,
      sintomas: this.sintomas,
      causa: this.causa,
      solucion: this.solucion,
      categoria: this.categoria?.nombre ?? 'General',
      estado: this.estado,
      verificado: this.verificado,
    };
  }

  // Forma del contrato REST.
  toJSON() {
    return {
      id: this.id,
      titulo: this.titulo,
      problema: this.problema,
      sintomas: this.sintomas,
      causa: this.causa,
      solucion: this.solucion,
      categoria: this.categoria,
      fecha_publicacion: this.fecha_publicacion,
      estado: this.estado,
      verificado: this.verificado,
      indexado_en: this.indexado_en,
    };
  }
}
