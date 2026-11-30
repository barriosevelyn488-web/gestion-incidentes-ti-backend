// Autora: Evelyn Barrios
import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', `No existe la ruta: ${req.method} ${req.originalUrl}`));
}
