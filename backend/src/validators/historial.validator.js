// [Evelyn · T29 · Validaciones de historial y calificación 1-5]
import { body, param } from 'express-validator';

export const validarIdParam = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El identificador debe ser un entero positivo')
    .toInt(),
];

export const validarCalificacionRespuesta = [
  ...validarIdParam,
  body('puntuacion')
    .isInt({ min: 1, max: 5 })
    .withMessage('La puntuación debe ser un número entero entre 1 y 5')
    .toInt(),
  body('comentario')
    .optional({ values: 'null' })
    .isString()
    .withMessage('El comentario debe ser texto')
    .trim()
    .isLength({ max: 500 })
    .withMessage('El comentario no puede superar los 500 caracteres'),
];
