// [Evelyn · T09 · Pool mysql2/promise (Singleton) + helper de transacción]
import mysql from 'mysql2/promise';
import { env } from './env.js';

// Único pool compartido (patrón Singleton)
export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  ssl: env.db.ssl,
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  dateStrings: true,      // Conserva DATETIME como texto sin corrimientos de zona horaria
  decimalNumbers: true,   // Devuelve DECIMAL (similitud, porcentajes) como number real
});

/**
 * Comprueba que MySQL responde ejecutando SELECT 1.
 */
export async function verificarConexionDb() {
  const [rows] = await pool.query('SELECT 1 AS ok');
  return rows[0]?.ok === 1;
}

/**
 * Ejecuta una operación crítica dentro de una transacción ACID real:
 * o se guardan todos los pasos (COMMIT) o se deshace todo (ROLLBACK).
 */
export async function conTransaccion(operacion) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const resultado = await operacion(connection);
    await connection.commit();
    return resultado;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
