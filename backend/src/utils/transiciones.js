// Autora: Evelyn Barrios
// Reglas del ciclo de vida del ticket (docs/DISENO_TICKETS_KANBAN.md §6).
import { ESTADOS_INCIDENTE_VALIDOS } from './filtros.js';

/** Transiciones que el dueño (rol USUARIO) puede hacer desde su vista. */
const TRANSICIONES_USUARIO = {
  Abierto: ['En revisión', 'Resuelto'],
  Resuelto: ['En revisión', 'Cerrado'],
};

/**
 * Devuelve los estados a los que se puede mover un ticket.
 * - ADMIN: cualquier estado excepto `Abierto` y el actual (Kanban).
 * - USUARIO dueño: enviar a soporte, marcar resuelto, cerrar o reabrir a revisión.
 * - USUARIO ajeno: ninguno.
 */
export function destinosPermitidos({ rol, esDueno, estadoActual }) {
  if (rol === 'ADMIN') {
    return ESTADOS_INCIDENTE_VALIDOS.filter((estado) => estado !== 'Abierto' && estado !== estadoActual);
  }
  if (!esDueno) {
    return [];
  }
  return [...(TRANSICIONES_USUARIO[estadoActual] || [])];
}

export default destinosPermitidos;
