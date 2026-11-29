// [Evelyn · T15 · Reglas de validación para filtros, creación y cambio de estado de incidentes]
import { body, param, query } from 'express-validator';
import {
  ESTADOS_INCIDENTE_VALIDOS,
  PRIORIDADES_VALIDAS,
} from '../utils/filtros.js';

const REGEX_FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;

export const validarIdIncidente = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El identificador del incidente debe ser un entero positivo')
    .toInt(),
];

export const validarListadoIncidentes = [
  query('categoria_id')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('categoria_id debe ser un entero positivo')
    .toInt(),
  query('prioridad')
    .optional({ values: 'falsy' })
    .trim()
    .isIn(PRIORIDADES_VALIDAS)
    .withMessage(`prioridad inválida; valores permitidos: ${PRIORIDADES_VALIDAS.join(', ')}`),
  query('estado')
    .optional({ values: 'falsy' })
    .trim()
    .isIn(ESTADOS_INCIDENTE_VALIDOS)
    .withMessage(`estado inválido; valores permitidos: ${ESTADOS_INCIDENTE_VALIDOS.join(', ')}`),
  query('fecha_inicio')
    .optional({ values: 'falsy' })
    .trim()
    .matches(REGEX_FECHA_ISO)
    .withMessage('fecha_inicio debe tener formato YYYY-MM-DD'),
  query('fecha_fin')
    .optional({ values: 'falsy' })
    .trim()
    .matches(REGEX_FECHA_ISO)
    .withMessage('fecha_fin debe tener formato YYYY-MM-DD'),
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('page debe ser un entero mayor o igual a 1')
    .toInt(),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('limit debe estar entre 1 y 100')
    .toInt(),
];

export const validarCrearIncidente = [
  body('titulo')
    .isString()
    .withMessage('El título es obligatorio')
    .trim()
    .isLength({ min: 5, max: 180 })
    .withMessage('El título debe tener entre 5 y 180 caracteres'),
  body('descripcion')
    .isString()
    .withMessage('La descripción es obligatoria')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('La descripción no puede estar vacía y acepta hasta 5000 caracteres'),
  body('categoria_id')
    .isInt({ min: 1 })
    .withMessage('categoria_id debe ser un entero positivo')
    .toInt(),
  body('prioridad')
    .isString()
    .withMessage('La prioridad es obligatoria')
    .trim()
    .isIn(PRIORIDADES_VALIDAS)
    .withMessage(`Prioridad inválida; permitidas: ${PRIORIDADES_VALIDAS.join(', ')}`),
  body('usuario_id')
    .isInt({ min: 1 })
    .withMessage('usuario_id debe ser un entero positivo')
    .toInt(),
  body('estado')
    .optional()
    .isString()
    .trim()
    .isIn(ESTADOS_INCIDENTE_VALIDOS)
    .withMessage(`Estado inválido; permitidos: ${ESTADOS_INCIDENTE_VALIDOS.join(', ')}`),
];

export const validarEstadoIncidente = [
  ...validarIdIncidente,
  body('estado')
    .isString()
    .withMessage('El estado es obligatorio')
    .trim()
    .isIn(ESTADOS_INCIDENTE_VALIDOS)
    .withMessage(`Estado inválido; permitidos: ${ESTADOS_INCIDENTE_VALIDOS.join(', ')}`),
];
