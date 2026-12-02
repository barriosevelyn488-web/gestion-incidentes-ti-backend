// Autora: Evelyn Barrios
import { BaseEntity } from './BaseEntity.js';

export class Incidente extends BaseEntity {
  constructor(row = {}) {
    super();
    this.id = row.id;
    this.titulo = row.titulo;
    this.descripcion = row.descripcion;
    this.categoria = {
      id: row.categoria_id,
      nombre: row.categoria_nombre,
    };
    this.prioridad = row.prioridad;
    this.estado = row.estado;
    this.fecha_creacion = this.formatearFecha(row.fecha_creacion);
    this.fecha_resolucion = this.formatearFecha(row.fecha_resolucion);
    this.enviado_soporte_en = this.formatearFecha(row.enviado_soporte_en);
    this.usuario = {
      id: row.usuario_id,
      nombre: row.usuario_nombre,
      area: row.usuario_area,
    };
  }

  tieneDescripcionValida() {
    return Boolean(this.descripcion && String(this.descripcion).trim().length > 0);
  }

  estaResuelto() {
    return this.estado === 'Resuelto' || this.estado === 'Cerrado';
  }

  toJSON() {
    return {
      id: this.id,
      titulo: this.titulo,
      descripcion: this.descripcion,
      categoria: this.categoria,
      prioridad: this.prioridad,
      estado: this.estado,
      fecha_creacion: this.fecha_creacion,
      fecha_resolucion: this.fecha_resolucion,
      enviado_soporte: Boolean(this.enviado_soporte_en),
      enviado_soporte_en: this.enviado_soporte_en,
      usuario: this.usuario,
    };
  }
}
