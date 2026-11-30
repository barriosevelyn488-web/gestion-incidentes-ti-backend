// Autora: Evelyn Barrios
import { BaseEntity } from './BaseEntity.js';

export class Usuario extends BaseEntity {
  constructor(row = {}) {
    super();
    this.id = row.id;
    this.nombre = row.nombre;
    this.correo = row.correo;
    this.area = row.area;
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      correo: this.correo,
      area: this.area,
    };
  }
}
