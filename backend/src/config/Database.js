// Autora: Evelyn Barrios
import mysql from 'mysql2/promise';
import { config } from './config.js';

export class Database {
  static #instance = null;

  constructor() {
    if (Database.#instance) {
      return Database.#instance;
    }

    this.pool = mysql.createPool({
      host: config.db.host,
      port: config.db.port,
      database: config.db.name,
      user: config.db.user,
      password: config.db.password,
      ssl: config.db.ssl,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      dateStrings: true,
      decimalNumbers: true,
    });

    Database.#instance = this;
  }

  static getInstance() {
    if (!Database.#instance) {
      Database.#instance = new Database();
    }
    return Database.#instance;
  }

  async query(sql, params = []) {
    return this.pool.query(sql, params);
  }

  async getConnection() {
    return this.pool.getConnection();
  }

  async verificarConexion() {
    const [filas] = await this.query('SELECT 1 AS ok');
    return filas[0]?.ok === 1;
  }

  async transaction(operacion) {
    const conexion = await this.getConnection();
    try {
      await conexion.beginTransaction();
      const resultado = await operacion(conexion);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }
}

export const db = Database.getInstance();
export default Database;
