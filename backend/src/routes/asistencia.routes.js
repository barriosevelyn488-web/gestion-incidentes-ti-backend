// [Evelyn · T18·T28 · POST /api/incidentes/:id/asistencia y POST /api/articulos/reindexar]
import { Router } from 'express';
import {
  postAsistenciaIncidente,
  postReindexarConocimiento,
} from '../controllers/asistencia.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import { validarSolicitudAsistencia } from '../validators/asistencia.validator.js';

const router = Router();

router.post(
  '/incidentes/:id/asistencia',
  validarSolicitudAsistencia,
  validarCampos,
  postAsistenciaIncidente,
);

router.post('/articulos/reindexar', postReindexarConocimiento);

export default router;
