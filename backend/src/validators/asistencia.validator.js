// Autora: Evelyn Barrios
import { body, param } from 'express-validator';

export const validarSolicitudAsistencia = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El identificador del incidente debe ser un entero positivo')
    .toInt(),
  body('pregunta')
    .optional({ values: 'null' })
    .isString()
    .withMessage('La pregunta debe ser texto')
    .custom((valor) => {
      if (String(valor).trim().length === 0) {
        throw new Error('La pregunta o descripción enviada no puede estar vacía');
      }
      return true;
    })
    .isLength({ max: 2000 })
    .withMessage('La pregunta no puede superar los 2000 caracteres'),
  body('descripcion')
    .optional({ values: 'null' })
    .isString()
    .custom((valor) => {
      if (String(valor).trim().length === 0) {
        throw new Error('La descripción no puede estar vacía');
      }
      return true;
    }),
];
