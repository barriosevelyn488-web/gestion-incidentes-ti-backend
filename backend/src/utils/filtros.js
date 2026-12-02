// Autora: Evelyn Barrios
import { AppError } from './AppError.js';

export const PRIORIDADES_VALIDAS = ['Baja', 'Media', 'Alta', 'Crítica'];
export const ESTADOS_INCIDENTE_VALIDOS = [
  'Abierto',
  'En revisión',
  'En proceso',
  'Demorado',
  'Resuelto',
  'Cerrado',
];
export const ESTADOS_RESUELTOS = ['Resuelto', 'Cerrado'];
/** Columnas del Kanban del admin, en orden (diseño PULSO). */
export const ESTADOS_TABLERO = ['En revisión', 'Demorado', 'Resuelto'];
const REGEX_FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;

export function esFechaRealValida(texto) {
  if (!REGEX_FECHA_ISO.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === texto;
}

export function parseFiltros(query = {}) {
  const detalles = [];

  // Un parámetro repetido (?a=1&a=2) o con corchetes llega como arreglo y se ignoraría en silencio.
  for (const campo of ['fecha_inicio', 'fecha_fin', 'categoria_id', 'prioridad']) {
    if (Array.isArray(query[campo]) || (query[campo] && typeof query[campo] === 'object')) {
      detalles.push({ field: campo, message: `${campo} debe enviarse una sola vez` });
    }
  }
  if (detalles.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', detalles[0].message, detalles);
  }

  const fechaInicio = query.fecha_inicio ? String(query.fecha_inicio).trim() : null;
  const fechaFin = query.fecha_fin ? String(query.fecha_fin).trim() : null;

  if (fechaInicio && !esFechaRealValida(fechaInicio)) {
    detalles.push({ field: 'fecha_inicio', message: 'Formato inválido; use YYYY-MM-DD' });
  }
  if (fechaFin && !esFechaRealValida(fechaFin)) {
    detalles.push({ field: 'fecha_fin', message: 'Formato inválido; use YYYY-MM-DD' });
  }
  if (fechaInicio && fechaFin && esFechaRealValida(fechaInicio) && esFechaRealValida(fechaFin) && fechaInicio > fechaFin) {
    detalles.push({
      field: 'fecha_inicio',
      message: 'fecha_inicio no puede ser mayor que fecha_fin',
    });
  }

  let categoriaId = null;
  if (query.categoria_id !== undefined && String(query.categoria_id).trim() !== '') {
    const num = Number(query.categoria_id);
    if (!Number.isInteger(num) || num < 1) {
      detalles.push({ field: 'categoria_id', message: 'Debe ser un entero positivo' });
    } else {
      categoriaId = num;
    }
  }

  let prioridad = null;
  if (query.prioridad !== undefined && String(query.prioridad).trim() !== '') {
    const valor = String(query.prioridad).trim();
    if (!PRIORIDADES_VALIDAS.includes(valor)) {
      detalles.push({
        field: 'prioridad',
        message: `Prioridad inválida; permitidas: ${PRIORIDADES_VALIDAS.join(', ')}`,
      });
    } else {
      prioridad = valor;
    }
  }

  if (detalles.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', detalles[0].message, detalles);
  }

  return [fechaInicio, fechaFin, categoriaId, prioridad];
}

export const construirParametrosAnalitica = parseFiltros;
