// [Majo · T31 · Validación de la granularidad de la tendencia]
import { query } from 'express-validator';
import { validarCampos } from '../middlewares/validate.js';
import { GRANULARIDADES } from '../models/tendencias.model.js';

const MENSAJE = `granularidad inválida; valores permitidos: ${GRANULARIDADES.join(', ')}`;

export const validarGranularidad = [
  query('granularidad')
    .optional({ values: 'falsy' })
    // Un parámetro repetido llega como arreglo e isIn lo aprobaría.
    .isString()
    .withMessage(MENSAJE)
    .bail()
    .isIn(GRANULARIDADES)
    .withMessage(MENSAJE),
  validarCampos,
];
