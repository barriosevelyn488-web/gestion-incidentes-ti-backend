// Autora: Evelyn Barrios
import { Router } from 'express';
import { asistenciaController } from '../controllers/asistencia.controller.js';
import { asistenciaRateLimit } from '../middlewares/rateLimit.js';
import { validarCampos } from '../middlewares/validate.js';
import { validarSolicitudAsistencia } from '../validators/asistencia.validator.js';

const router = Router();

router.post(
  '/incidentes/:id/asistencia',
  asistenciaRateLimit,
  validarSolicitudAsistencia,
  validarCampos,
  asistenciaController.postAsistencia
);

router.post('/articulos/reindexar', asistenciaController.postReindexar);

export default router;
