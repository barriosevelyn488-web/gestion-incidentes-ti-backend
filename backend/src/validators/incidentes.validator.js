// Autora: Evelyn Barrios
import { body, param, query } from 'express-validator';
import {
  ESTADOS_INCIDENTE_VALIDOS,
  PRIORIDADES_VALIDAS,
  esFechaRealValida,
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
    .custom((valor) => {
      if (!esFechaRealValida(valor)) {
        throw new Error('fecha_inicio debe ser una fecha válida YYYY-MM-DD');
      }
      return true;
    }),
  query('fecha_fin')
    .optional({ values: 'falsy' })
    .trim()
    .custom((valor, { req }) => {
      if (!esFechaRealValida(valor)) {
        throw new Error('fecha_fin debe ser una fecha válida YYYY-MM-DD');
      }
      const inicio = req.query?.fecha_inicio ? String(req.query.fecha_inicio).trim() : '';
      if (inicio && esFechaRealValida(inicio) && inicio > valor) {
        throw new Error('fecha_inicio no puede ser mayor que fecha_fin');
      }
      return true;
    }),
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
    .not()
    .isArray()
    .withMessage('categoria_id debe ser un entero positivo')
    .bail()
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
    .custom((valor, { req }) => {
      if (req.user?.rol === 'USUARIO') return true;
      if (typeof valor !== 'number' && typeof valor !== 'string') {
        throw new Error('usuario_id debe ser un entero positivo');
      }
      const num = Number(valor);
      if (!Number.isInteger(num) || num < 1) {
        throw new Error('usuario_id debe ser un entero positivo');
      }
      return true;
    })
    .customSanitizer((valor) => (valor !== undefined && valor !== '' ? Number(valor) : valor)),
  body('estado')
    .optional()
    .isString()
    .trim()
    .isIn(ESTADOS_INCIDENTE_VALIDOS)
    .withMessage(`Estado inválido; permitidos: ${ESTADOS_INCIDENTE_VALIDOS.join(', ')}`),
];

const comentarioOpcional = body('comentario')
  .optional({ values: 'null' })
  .isString()
  .withMessage('El comentario debe ser texto')
  .trim()
  .isLength({ max: 1000 })
  .withMessage('El comentario acepta hasta 1000 caracteres');

export const validarEstadoIncidente = [
  ...validarIdIncidente,
  body('estado')
    .isString()
    .withMessage('El estado es obligatorio')
    .trim()
    .isIn(ESTADOS_INCIDENTE_VALIDOS)
    .withMessage(`Estado inválido; permitidos: ${ESTADOS_INCIDENTE_VALIDOS.join(', ')}`),
  comentarioOpcional,
];

const CAMPOS_EDITABLES = ['titulo', 'descripcion', 'categoria_id', 'prioridad'];

export const validarActualizarIncidente = [
  ...validarIdIncidente,
  body().custom((cuerpo) => {
    if (!cuerpo || !CAMPOS_EDITABLES.some((campo) => cuerpo[campo] !== undefined)) {
      throw new Error(`Envía al menos un campo editable: ${CAMPOS_EDITABLES.join(', ')}`);
    }
    return true;
  }),
  body('titulo')
    .optional()
    .isString()
    .withMessage('El título debe ser texto')
    .trim()
    .isLength({ min: 5, max: 180 })
    .withMessage('El título debe tener entre 5 y 180 caracteres'),
  body('descripcion')
    .optional()
    .isString()
    .withMessage('La descripción debe ser texto')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('La descripción no puede estar vacía y acepta hasta 5000 caracteres'),
  body('categoria_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('categoria_id debe ser un entero positivo')
    .toInt(),
  body('prioridad')
    .optional()
    .isString()
    .trim()
    .isIn(PRIORIDADES_VALIDAS)
    .withMessage(`Prioridad inválida; permitidas: ${PRIORIDADES_VALIDAS.join(', ')}`),
];

export const validarComentario = [
  ...validarIdIncidente,
  body('comentario')
    .isString()
    .withMessage('El comentario es obligatorio')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('El comentario no puede estar vacío y acepta hasta 1000 caracteres'),
];

const categoriaQuery = query('categoria_id')
  .optional({ values: 'falsy' })
  .isInt({ min: 1 })
  .withMessage('categoria_id debe ser un entero positivo')
  .toInt();

export const validarTablero = [
  categoriaQuery,
  query('prioridad')
    .optional({ values: 'falsy' })
    .trim()
    .isIn(PRIORIDADES_VALIDAS)
    .withMessage(`prioridad inválida; valores permitidos: ${PRIORIDADES_VALIDAS.join(', ')}`),
];

export const validarRadar = [categoriaQuery];
