// Autora: Evelyn Barrios
import { BaseEntity } from './BaseEntity.js';

export class Usuario extends BaseEntity {
  constructor(row = {}) {
    super();
    this.id = row.id;
    this.nombre = row.nombre;
    this.correo = row.correo;
    this.area = row.area;
    if (row.rol) {
      this.rol = row.rol;
    }
  }

  toJSON() {
    const base = {
      id: this.id,
      nombre: this.nombre,
      correo: this.correo,
      area: this.area,
    };
    if (this.rol) {
      base.rol = this.rol;
    }
    return base;
  }
}
