// Convierte los incidentes en el INSERT de 04_seed_incidentes.sql.
export class EscritorSql {
  constructor(semilla) {
    this.semilla = semilla;
  }

  escribir(incidentes) {
    const filas = incidentes.map((incidente, indice) => this.fila(incidente, indice + 1));
    return `-- [Majo · T08 · ${incidentes.length} incidentes históricos]
-- Archivo generado por database/scripts/generar_incidentes.js (semilla ${this.semilla}).
-- No editar a mano: cambiar el script y volver a generarlo.

SET NAMES utf8mb4;
USE gestion_incidentes_ti;

INSERT INTO incidentes
    (id, titulo, descripcion, categoria_id, prioridad, estado,
     fecha_creacion, fecha_resolucion, usuario_id)
VALUES
${filas.join(',\n')};
`;
  }

  fila(i, id) {
    const valores = [
      id,
      this.texto(i.titulo),
      this.texto(i.descripcion),
      i.categoriaId,
      this.texto(i.prioridad),
      this.texto(i.estado),
      this.fecha(i.creado),
      this.fecha(i.resuelto),
      i.usuarioId,
    ];
    return `    (${valores.join(', ')})`;
  }

  texto(valor) {
    return `'${valor.replaceAll("'", "''")}'`;
  }

  fecha(ms) {
    return ms === null ? 'NULL' : `'${new Date(ms).toISOString().slice(0, 19).replace('T', ' ')}'`;
  }
}
