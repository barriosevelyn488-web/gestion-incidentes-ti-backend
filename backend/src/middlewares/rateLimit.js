// Autora: Evelyn Barrios
import rateLimit from 'express-rate-limit';
import { config } from '../config/config.js';

export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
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

export const asistenciaRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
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
