// Autora: Evelyn Barrios
import { Database } from './Database.js';

const dbInstance = Database.getInstance();

export const pool = dbInstance.pool;

export async function verificarConexionDb() {
  return dbInstance.verificarConexion();
}

export async function conTransaccion(operacion) {
  return dbInstance.transaction(operacion);
}
