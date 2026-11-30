// [Majo · T31 · Ind 3, 5 y 6: da a las filas la forma del contrato]
import {
  consultarCategoriaRecurrente,
  consultarTendencia,
  consultarTiempoResolucion,
} from '../models/tendencias.model.js';

export async function obtenerTendencia(params4, granularidad = 'semana') {
  const filas = await consultarTendencia(params4, granularidad);
  return filas.map((f) => ({
    periodo: f.periodo,
    inicio: f.inicio,
    total: Number(f.total),
    // La primera fila no tiene periodo anterior: se conserva null, no 0.
    variacion: f.variacion === null ? null : Number(f.variacion),
  }));
}

export async function obtenerTiempoResolucion(params4) {
  const filas = await consultarTiempoResolucion(params4);
  return filas.map((f) => ({
    categoria: f.categoria,
    resueltos: Number(f.resueltos),
    promedio_horas: Number(f.promedio_horas),
    min_horas: Number(f.min_horas),
    max_horas: Number(f.max_horas),
  }));
}

export function armarCategoriaRecurrente(filas) {
  const primera = filas[0];
  return {
    top: primera
      ? {
          categoria: primera.categoria,
          total: Number(primera.total_categoria),
          porcentaje: Number(primera.porcentaje_categoria),
        }
      : null,
    problemas: filas.map((f) => ({
      categoria: f.categoria,
      problema: f.problema,
      ocurrencias: Number(f.ocurrencias),
      porcentaje_en_categoria: Number(f.porcentaje_en_categoria),
    })),
  };
}

export async function obtenerCategoriaRecurrente(params4) {
  return armarCategoriaRecurrente(await consultarCategoriaRecurrente(params4));
}
