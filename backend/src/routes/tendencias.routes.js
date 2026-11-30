// [Majo · T31 · /analitica: tendencia, tiempo-resolucion, categoria-recurrente]
import { Router } from 'express';
import { query } from 'express-validator';
import {
  getCategoriaRecurrente,
  getTendencia,
  getTiempoResolucion,
} from '../controllers/tendencias.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import { validarFiltrosAnalitica } from '../validators/analitica.validator.js';

const validarGranularidad = [
  query('granularidad')
    .optional({ values: 'falsy' })
    .isIn(['semana', 'dia'])
    .withMessage('granularidad inválida; valores permitidos: semana, dia'),
  validarCampos,
];

const router = Router();

router.get('/tendencia', validarFiltrosAnalitica, validarGranularidad, getTendencia);
router.get('/tiempo-resolucion', validarFiltrosAnalitica, getTiempoResolucion);
router.get('/categoria-recurrente', validarFiltrosAnalitica, getCategoriaRecurrente);

export default router;
