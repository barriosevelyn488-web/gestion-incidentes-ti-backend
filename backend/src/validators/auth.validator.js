// Autora: Evelyn Barrios
import { body } from 'express-validator';

export const validarLogin = [
  body('correo')
    .isEmail()
    .withMessage('Ingresa un correo electrónico válido')
    .normalizeEmail(),
  body('password')
    .isString()
    .withMessage('La contraseña es obligatoria')
    .notEmpty()
    .withMessage('La contraseña no puede estar vacía'),
];

export const validarRegistro = [
  body('nombre')
    .isString()
    .withMessage('El nombre es obligatorio')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('El nombre debe tener entre 3 y 120 caracteres'),
  body('correo')
    .isEmail()
    .withMessage('Ingresa un correo electrónico válido')
    .normalizeEmail(),
  body('area')
    .isString()
    .withMessage('El área es obligatoria')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('El área debe tener entre 2 y 80 caracteres'),
  body('password')
    .isString()
    .withMessage('La contraseña es obligatoria')
    .isLength({ min: 6, max: 72 })
    .withMessage('La contraseña debe tener entre 6 y 72 caracteres'),
];
