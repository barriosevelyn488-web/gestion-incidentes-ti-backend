// Autora: Evelyn Barrios
import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';
import { AppError } from '../utils/AppError.js';

function extraerToken(req) {
  const cookieToken = req.cookies?.[config.auth.cookieName];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function requireAuth(req, _res, next) {
  if (!config.auth.enabled) {
    return next();
  }

  const token = extraerToken(req);
  if (!token) {
    return next(new AppError(401, 'UNAUTHENTICATED', 'Inicia sesión para continuar'));
  }

  try {
    const payload = jwt.verify(token, config.auth.jwtSecret, { algorithms: [config.auth.algoritmo] });
    req.user = {
      id: Number(payload.id),
      nombre: payload.nombre,
      correo: payload.correo,
      area: payload.area,
      rol: payload.rol || 'USUARIO',
    };
    return next();
  } catch {
    return next(new AppError(401, 'UNAUTHENTICATED', 'Tu sesión expiró o no es válida'));
  }
}
