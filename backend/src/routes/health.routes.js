// [Evelyn · T09 · GET /api/health]
import { Router } from 'express';
import { verificarConexionDb } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { responderOk } from '../utils/response.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const dbActiva = await verificarConexionDb();
    if (!dbActiva) {
      throw new Error('SELECT 1 sin respuesta');
    }
    return responderOk(res, { status: 'up', db: 'up' });
  } catch {
    throw new AppError(503, 'DB_UNAVAILABLE', 'La base de datos MySQL no está disponible');
  }
});

export default router;
