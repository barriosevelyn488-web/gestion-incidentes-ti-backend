// Autora: Evelyn Barrios
import { body, param, query } from 'express-validator';
import { validarRegistro } from './auth.validator.js';

export const ROLES_VALIDOS = ['ADMIN', 'USUARIO'];
const CAMPOS_EDITABLES = ['nombre', 'area', 'rol', 'activo', 'password'];

const rol = (opcional) =>
  (opcional ? body('rol').optional() : body('rol'))
    .isIn(ROLES_VALIDOS)
    .withMessage(`Rol inválido; permitidos: ${ROLES_VALIDOS.join(', ')}`);

export const validarListadoUsuarios = [
  query('q')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('La búsqueda acepta hasta 100 caracteres'),
  query('rol')
    .optional({ values: 'falsy' })
    .isIn(ROLES_VALIDOS)
    .withMessage(`Rol inválido; permitidos: ${ROLES_VALIDOS.join(', ')}`),
  query('activo')
    .optional({ values: 'falsy' })
    .isBoolean()
    .withMessage('activo debe ser true o false')
    .toBoolean(),
];

/** Mismas reglas que el registro público, más el rol que elige el admin. */
export const validarCrearUsuario = [...validarRegistro, rol(true)];

export const validarIdUsuario = [
  param('id').isInt({ min: 1 }).withMessage('El identificador del usuario debe ser un entero positivo').toInt(),
];

export const validarActualizarUsuario = [
  ...validarIdUsuario,
  body().custom((cuerpo) => {
    if (!cuerpo || !CAMPOS_EDITABLES.some((campo) => cuerpo[campo] !== undefined)) {
      throw new Error(`Envía al menos un campo editable: ${CAMPOS_EDITABLES.join(', ')}`);
    }
    return true;
  }),
  body('nombre')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('El nombre debe tener entre 3 y 120 caracteres'),
  body('area')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('El área debe tener entre 2 y 80 caracteres'),
  rol(true),
  body('activo').optional().isBoolean({ strict: false }).withMessage('activo debe ser true o false').toBoolean(),
  body('password')
    .optional()
    .isString()
    .isLength({ min: 6, max: 72 })
    .withMessage('La contraseña debe tener entre 6 y 72 caracteres'),
];
