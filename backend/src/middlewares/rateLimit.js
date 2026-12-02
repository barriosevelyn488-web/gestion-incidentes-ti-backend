// Autora: Evelyn Barrios
import rateLimit from 'express-rate-limit';
import { config } from '../config/config.js';

export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.limites.apiMax,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => config.nodeEnv === 'test',
  message: {
    ok: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Demasiadas solicitudes desde esta IP. Intenta de nuevo más tarde.',
      details: [],
    },
  },
});

// Freno a la fuerza bruta en login y registro: intentos fallidos por IP cada 15 minutos.
// Los inicios de sesión correctos no cuentan.
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.limites.loginMax,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => config.nodeEnv === 'test',
  message: {
    ok: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Demasiados intentos de inicio de sesión. Espera 15 minutos e inténtalo de nuevo.',
      details: [],
    },
  },
});

export const asistenciaRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.limites.asistenciaMax,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => config.nodeEnv === 'test',
  message: {
    ok: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Demasiadas consultas seguidas al asistente IA. Espera unos minutos.',
      details: [],
    },
  },
});
