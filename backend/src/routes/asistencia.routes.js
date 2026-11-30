import { Router } from 'express';
import { asistenciaController } from '../controllers/asistencia.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import { validarSolicitudAsistencia } from '../validators/asistencia.validator.js';

const router = Router();

router.post(
  '/incidentes/:id/asistencia',
  validarSolicitudAsistencia,
  validarCampos,
  asistenciaController.postAsistencia
);

router.post('/articulos/reindexar', asistenciaController.postReindexar);

export default router;
