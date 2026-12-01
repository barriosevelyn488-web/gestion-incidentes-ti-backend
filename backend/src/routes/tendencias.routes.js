// [Majo · T31 · /analitica: tendencia, tiempo-resolucion, categoria-recurrente]
import { Router } from 'express';
import { tendenciasController } from '../controllers/tendencias.controller.js';
import { validarFiltrosAnalitica } from '../validators/analitica.validator.js';
import { validarGranularidad } from '../validators/tendencias.validator.js';

const router = Router();

router.get('/tendencia', validarFiltrosAnalitica, validarGranularidad, tendenciasController.getTendencia);
router.get('/tiempo-resolucion', validarFiltrosAnalitica, tendenciasController.getTiempoResolucion);
router.get('/categoria-recurrente', validarFiltrosAnalitica, tendenciasController.getCategoriaRecurrente);

export default router;
