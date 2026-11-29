// [Evelyn · T30 · Rutas /api/analitica: resumen, por-periodo, por-categoria, tasa-resolucion y por-prioridad]
import { Router } from 'express';
import {
  getPorCategoria,
  getPorPeriodo,
  getPorPrioridad,
  getResumen,
  getTasaResolucion,
} from '../controllers/analitica.controller.js';
import { validarFiltrosAnalitica } from '../validators/analitica.validator.js';

const router = Router();

router.get('/resumen', validarFiltrosAnalitica, getResumen);
router.get('/por-periodo', validarFiltrosAnalitica, getPorPeriodo);
router.get('/por-categoria', validarFiltrosAnalitica, getPorCategoria);
router.get('/tasa-resolucion', validarFiltrosAnalitica, getTasaResolucion);
router.get('/por-prioridad', validarFiltrosAnalitica, getPorPrioridad);

export default router;
