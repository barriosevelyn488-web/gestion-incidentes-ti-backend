// Autora: Evelyn Barrios
import { config } from '../config/config.js';
import { AppError } from '../utils/AppError.js';

export function requireRole(...rolesPermitidos) {
  return (req, _res, next) => {
    if (!config.auth.enabled) {
      return next();
    }

    if (!req.user) {
      return next(new AppError(401, 'UNAUTHENTICATED', 'Inicia sesión para continuar'));
    }

    if (!rolesPermitidos.includes(req.user.rol)) {
      return next(new AppError(403, 'FORBIDDEN', 'No tienes permisos para realizar esta acción'));
    }

    return next();
  };
}

export const requireAdmin = requireRole('ADMIN');
