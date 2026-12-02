// Autora: Evelyn Barrios
import { body, param, query } from 'express-validator';

export const validarListadoHistorial = [
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('limit debe estar entre 1 y 100')
    .toInt(),
];

export const validarIdParam = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El identificador debe ser un entero positivo')
    .toInt(),
];

export const validarCalificacionRespuesta = [
  ...validarIdParam,
  body('puntuacion')
    .isInt({ min: 1, max: 5, allow_leading_zeroes: false })
    .bail()
    .custom((valor) => typeof valor === 'number')
    .withMessage('La puntuación debe ser un número entero entre 1 y 5')
    .bail()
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
