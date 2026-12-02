// Autora: Evelyn Barrios
import { config } from '../config/config.js';
import { AppError } from '../utils/AppError.js';

export function errorHandler(error, req, res, next) {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'El cuerpo JSON enviado no es válido',
        details: [],
      },
    });
  }

  if (error?.type === 'entity.too.large') {
    return res.status(413).json({
      ok: false,
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'El cuerpo enviado es demasiado grande', details: [] },
    });
  }

  if (error instanceof AppError) {
    return res.status(error.status).json({
      ok: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details || [],
      },
    });
  }

  if (error?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      ok: false,
      error: {
        code: 'CONFLICT',
        message: 'Ya existe un registro con esos datos',
        details: [],
      },
    });
  }

  if (error?.code === 'ER_NO_REFERENCED_ROW_2' || error?.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(422).json({
      ok: false,
      error: {
        code: 'INVALID_REFERENCE',
        message: 'La referencia indicada no existe en la base de datos',
        details: [],
      },
    });
  }

  if (error?.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Los datos no cumplen las reglas de validación de la tabla',
        details: [],
      },
    });
  }

  if (config.nodeEnv !== 'test') {
    console.error('Error en el servidor:', error?.message || error);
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
