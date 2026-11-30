// Autora: Evelyn Barrios
import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

export function validarCampos(req, res, next) {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) {
    return next();
  }

  const detalles = resultado.array({ onlyFirstError: true }).map((error) => ({
    field: error.path || error.param || 'general',
    message: error.msg,
  }));

  return next(new AppError(400, 'VALIDATION_ERROR', detalles[0].message, detalles));
}

export const validate = validarCampos;
