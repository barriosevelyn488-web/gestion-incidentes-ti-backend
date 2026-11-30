// Autora: Evelyn Barrios
import { Router } from 'express';
import { Database } from '../config/Database.js';
import { AppError } from '../utils/AppError.js';
import { responderOk } from '../utils/response.js';

const router = Router();
const database = Database.getInstance();

router.get('/', async (req, res, next) => {
  try {
    const conectada = await database.verificarConexion();
    if (!conectada) {
      return next(new AppError(503, 'DB_UNAVAILABLE', 'La base de datos MySQL no está disponible'));
    }
    return responderOk(res, { status: 'up', db: 'up' });
  } catch (error) {
    return next(new AppError(503, 'DB_UNAVAILABLE', 'La base de datos MySQL no está disponible'));
  }
});

export default router;
