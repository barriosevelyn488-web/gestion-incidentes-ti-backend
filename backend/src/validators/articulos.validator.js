// [Majo · T16 · Reglas de validación de artículos]
import { body, param, query } from 'express-validator';

export const ESTADOS_ARTICULO = ['Activo', 'Borrador', 'Inactivo'];
const MENSAJE_ESTADO = `estado inválido; valores permitidos: ${ESTADOS_ARTICULO.join(', ')}`;
const MENSAJE_VERIFICADO = 'verificado debe ser true o false';

// isIn, isInt e isBoolean revisan los arreglos elemento por elemento (y un [] pasa):
// por eso los arreglos se rechazan antes.
const unSoloValor = (cadena, mensaje) => cadena.not().isArray().withMessage(mensaje).bail();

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
  unSoloValor(query('estado').optional({ values: 'falsy' }), MENSAJE_ESTADO)
    .isIn(ESTADOS_ARTICULO)
    .withMessage(MENSAJE_ESTADO),
  unSoloValor(query('verificado').optional({ values: 'falsy' }), MENSAJE_VERIFICADO)
    .isIn(['true', 'false'])
    .withMessage(MENSAJE_VERIFICADO),
  unSoloValor(query('categoria_id').optional({ values: 'falsy' }), 'categoria_id debe ser un entero positivo')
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
  unSoloValor(body('categoria_id').optional({ values: 'null' }), 'categoria_id debe ser un entero positivo o null')
    .isInt({ min: 1 })
    .withMessage('categoria_id debe ser un entero positivo o null')
    .toInt(),
  unSoloValor(body('estado').optional(), MENSAJE_ESTADO).isIn(ESTADOS_ARTICULO).withMessage(MENSAJE_ESTADO),
  unSoloValor(body('verificado').optional(), MENSAJE_VERIFICADO)
    .isBoolean({ strict: true })
    .withMessage(MENSAJE_VERIFICADO),
];

export const validarEdicionArticulo = [...validarIdArticulo, ...validarArticulo];

export const validarEstadoArticulo = [
  ...validarIdArticulo,
  unSoloValor(body('estado'), MENSAJE_ESTADO).isIn(ESTADOS_ARTICULO).withMessage(MENSAJE_ESTADO),
  unSoloValor(body('verificado').optional(), MENSAJE_VERIFICADO)
    .isBoolean({ strict: true })
    .withMessage(MENSAJE_VERIFICADO),
];
