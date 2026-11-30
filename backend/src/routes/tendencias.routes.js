// [Majo · T31 · /analitica: tendencia, tiempo-resolucion, categoria-recurrente]
import { Router } from 'express';
import { query } from 'express-validator';
import { tendenciasController } from '../controllers/tendencias.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import { GRANULARIDADES } from '../models/tendencias.model.js';
import { validarFiltrosAnalitica } from '../validators/analitica.validator.js';

const validarGranularidad = [
  query('granularidad')
    .optional({ values: 'falsy' })
    .isIn(GRANULARIDADES)
    .withMessage(`granularidad inválida; valores permitidos: ${GRANULARIDADES.join(', ')}`),
  validarCampos,
];

const router = Router();

router.get('/tendencia', validarFiltrosAnalitica, validarGranularidad, tendenciasController.getTendencia);
router.get('/tiempo-resolucion', validarFiltrosAnalitica, tendenciasController.getTiempoResolucion);
router.get('/categoria-recurrente', validarFiltrosAnalitica, tendenciasController.getCategoriaRecurrente);

export default router;
