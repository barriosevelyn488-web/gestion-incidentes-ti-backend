// [Evelyn · T09 · Responde TODOS los errores con el sobre estándar { ok: false, error }]
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function errorHandler(err, _req, res, _next) {
  // JSON mal formado enviado por el cliente
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'El cuerpo JSON de la petición no es válido',
        details: [],
      },
    });
  }

  // Errores controlados de negocio / validación
  if (err instanceof AppError) {
    return res.status(err.status).json({
      ok: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details || [],
      },
    });
  }

  // Traducción de errores frecuentes de integridad en MySQL 8
  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      ok: false,
      error: {
        code: 'CONFLICT',
        message: 'Ya existe un registro con esos datos únicos',
        details: [],
      },
    });
  }

  if (err?.code === 'ER_NO_REFERENCED_ROW_2' || err?.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(422).json({
      ok: false,
      error: {
        code: 'INVALID_REFERENCE',
        message: 'La referencia indicada (categoría, usuario o incidente) no existe',
        details: [],
      },
    });
  }

  if (err?.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Los datos violan una regla de coherencia de la base de datos',
        details: [],
      },
    });
  }

  if (env.nodeEnv !== 'test') {
    console.error('[ERROR_INTERNO]', err?.code || err?.name, err?.message);
  }

  return res.status(500).json({
    ok: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error interno en el servidor',
      details: [],
    },
  });
}
