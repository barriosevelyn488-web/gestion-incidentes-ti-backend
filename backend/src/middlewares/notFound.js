// [Evelyn · T09 · 404 para rutas que no existen]
import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(
    new AppError(
      404,
      'NOT_FOUND',
      `No existe el recurso solicitado: ${req.method} ${req.originalUrl}`,
    ),
  );
}
