// Autora: Evelyn Barrios
import { Router } from 'express';
import { asistenciaController } from '../controllers/asistencia.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { asistenciaRateLimit } from '../middlewares/rateLimit.js';
import { requireAdmin } from '../middlewares/roles.js';
import { validarCampos } from '../middlewares/validate.js';
import { validarSolicitudAsistencia } from '../validators/asistencia.validator.js';

const router = Router();

router.post(
  '/incidentes/:id/asistencia',
  requireAuth,
  asistenciaRateLimit,
  validarSolicitudAsistencia,
  validarCampos,
  asistenciaController.postAsistencia
);

router.post('/articulos/reindexar', requireAuth, requireAdmin, asistenciaController.postReindexar);

export default router;
