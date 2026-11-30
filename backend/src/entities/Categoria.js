// Autora: Evelyn Barrios
import { BaseEntity } from './BaseEntity.js';

export class Categoria extends BaseEntity {
  constructor(row = {}) {
    super();
    this.id = row.id;
    this.nombre = row.nombre;
    this.descripcion = row.descripcion;
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
    };
  }
}
