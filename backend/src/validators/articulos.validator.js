// [Majo · T16 · Reglas de validación de artículos]
import { body, param, query } from 'express-validator';

export const ESTADOS_ARTICULO = ['Activo', 'Borrador', 'Inactivo'];
const MENSAJE_ESTADO = `estado inválido; valores permitidos: ${ESTADOS_ARTICULO.join(', ')}`;

const textoObligatorio = (campo, { min = 1, max = 5000 } = {}) =>
  body(campo)
    .isString()
    .withMessage(`${campo} es obligatorio`)
    .bail()
    .trim()
    .isLength({ min, max })
    .withMessage(`${campo} debe tener entre ${min} y ${max} caracteres`);

export const validarIdArticulo = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El identificador del artículo debe ser un entero positivo')
    .toInt(),
];

export const validarListadoArticulos = [
  query('estado').optional({ values: 'falsy' }).isIn(ESTADOS_ARTICULO).withMessage(MENSAJE_ESTADO),
  query('verificado')
    .optional({ values: 'falsy' })
    .isIn(['true', 'false'])
    .withMessage('verificado debe ser true o false'),
  query('categoria_id')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('categoria_id debe ser un entero positivo'),
  query('q')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('q debe ser un texto')
    .bail()
    .isLength({ max: 200 })
    .withMessage('q acepta hasta 200 caracteres'),
];

export const validarArticulo = [
  textoObligatorio('titulo', { min: 5, max: 200 }),
  textoObligatorio('problema'),
  textoObligatorio('sintomas'),
  textoObligatorio('causa'),
  textoObligatorio('solucion'),
  body('categoria_id')
    .optional({ values: 'null' })
    .isInt({ min: 1 })
    .withMessage('categoria_id debe ser un entero positivo o null')
    .toInt(),
  body('estado').optional().isIn(ESTADOS_ARTICULO).withMessage(MENSAJE_ESTADO),
  body('verificado')
    .optional()
    .isBoolean({ strict: true })
    .withMessage('verificado debe ser true o false'),
];

export const validarEdicionArticulo = [...validarIdArticulo, ...validarArticulo];

export const validarEstadoArticulo = [
  ...validarIdArticulo,
  body('estado').isIn(ESTADOS_ARTICULO).withMessage(MENSAJE_ESTADO),
  body('verificado')
    .optional()
    .isBoolean({ strict: true })
    .withMessage('verificado debe ser true o false'),
];
