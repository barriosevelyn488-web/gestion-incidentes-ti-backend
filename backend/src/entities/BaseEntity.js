// Autora: Evelyn Barrios
export class BaseEntity {
  formatearFecha(valor) {
    if (!valor) return null;
    return String(valor).replace(' ', 'T');
  }

  toJSON() {
    return { ...this };
  }
}
