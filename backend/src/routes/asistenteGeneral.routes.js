// [Majo · Asistente · POST /api/asistente/pregunta]
import { Router } from 'express';
import { body } from 'express-validator';
import { asistenteGeneralController } from '../controllers/asistenteGeneral.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { asistenciaRateLimit } from '../middlewares/rateLimit.js';
import { validarCampos } from '../middlewares/validate.js';

export const validarPregunta = [
  body('pregunta')
    .isString()
    .withMessage('Escribe tu pregunta')
    .bail()
    .trim()
    .isLength({ min: 2, max: 500 })
    .withMessage('La pregunta debe tener entre 2 y 500 caracteres'),
];

const router = Router();

router.post('/pregunta', requireAuth, asistenciaRateLimit, validarPregunta, validarCampos, asistenteGeneralController.postPregunta);

export default router;
