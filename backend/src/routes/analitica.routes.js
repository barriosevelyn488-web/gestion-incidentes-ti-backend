// Autora: Evelyn Barrios
import { Router } from 'express';
import { analiticaController } from '../controllers/analitica.controller.js';
import { validarFiltrosAnalitica } from '../validators/analitica.validator.js';

const router = Router();

router.get('/resumen', validarFiltrosAnalitica, analiticaController.getResumen);
router.get('/por-periodo', validarFiltrosAnalitica, analiticaController.getPorPeriodo);
router.get('/por-categoria', validarFiltrosAnalitica, analiticaController.getPorCategoria);
router.get('/tasa-resolucion', validarFiltrosAnalitica, analiticaController.getTasaResolucion);
router.get('/por-prioridad', validarFiltrosAnalitica, analiticaController.getPorPrioridad);

export default router;
