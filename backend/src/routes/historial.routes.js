// [Evelyn · T29 · Rutas de historial de consultas y calificaciones (RF08)]
import { Router } from 'express';
import {
  getConsultaPorId,
  getConsultasDeIncidente,
  postCalificacionRespuesta,
} from '../controllers/historial.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarCalificacionRespuesta,
  validarIdParam,
} from '../validators/historial.validator.js';

const router = Router();

router.get('/incidentes/:id/consultas', validarIdParam, validarCampos, getConsultasDeIncidente);
router.get('/consultas/:id', validarIdParam, validarCampos, getConsultaPorId);
router.post(
  '/respuestas/:id/calificacion',
  validarCalificacionRespuesta,
  validarCampos,
  postCalificacionRespuesta,
);

export default router;
