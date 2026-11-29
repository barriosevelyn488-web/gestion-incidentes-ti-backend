// [Evelyn · T09 · Junta errores de express-validator y lanza AppError 400]
import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

export function validarCampos(req, _res, next) {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) {
    return next();
  }

  const details = resultado.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param || 'general',
    message: err.msg,
  }));

  return next(new AppError(400, 'VALIDATION_ERROR', details[0].message, details));
}

export const validate = validarCampos;
