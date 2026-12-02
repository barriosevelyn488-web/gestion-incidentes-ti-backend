// Autora: Evelyn Barrios
// Reglas del ciclo de vida del ticket (docs/DISENO_TICKETS_KANBAN.md §6).
import { ESTADOS_TABLERO } from './filtros.js';

/**
 * Devuelve los estados a los que se puede mover un ticket.
 * - ADMIN: las columnas del Kanban (En revisión, Demorado, Resuelto) excepto la actual.
 * - USUARIO dueño: solo "Enviar a soporte" (Abierto → En revisión); el resto lo decide soporte.
 * - USUARIO ajeno: ninguno.
 */
export function destinosPermitidos({ rol, esDueno, estadoActual }) {
  if (rol === 'ADMIN') {
    return ESTADOS_TABLERO.filter((estado) => estado !== estadoActual);
  }
  if (esDueno && estadoActual === 'Abierto') {
    return ['En revisión'];
  }
  return [];
}

export default destinosPermitidos;
