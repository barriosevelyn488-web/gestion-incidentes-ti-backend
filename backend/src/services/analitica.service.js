// [Evelyn · T30 · Servicio de analítica: Indicadores 1, 2, 4, 7 y tarjetas resumen KPI]
import {
  consultarPorCategoria,
  consultarPorPeriodo,
  consultarPorPrioridad,
  consultarPromedioHorasGlobal,
  consultarTasaResolucion,
} from '../models/analitica.model.js';

export async function obtenerResumenAnalitica(params4) {
  const [tasa, promedioHoras, categorias] = await Promise.all([
    consultarTasaResolucion(params4),
    consultarPromedioHorasGlobal(params4),
    consultarPorCategoria(params4),
  ]);

  const top = categorias[0] || null;

  return {
    total: tasa.total,
    resueltos: tasa.resueltos,
    tasa_resolucion_pct: tasa.tasa_resolucion_pct,
    promedio_horas: promedioHoras,
    categoria_top: top
      ? {
          nombre: top.categoria,
          total: top.frecuencia,
          porcentaje: top.porcentaje,
        }
      : null,
  };
}

export async function obtenerPorPeriodo(params4) {
  return consultarPorPeriodo(params4);
}

export async function obtenerPorCategoria(params4) {
  return consultarPorCategoria(params4);
}

export async function obtenerTasaResolucion(params4) {
  return consultarTasaResolucion(params4);
}

export async function obtenerPorPrioridad(params4) {
  return consultarPorPrioridad(params4);
}
