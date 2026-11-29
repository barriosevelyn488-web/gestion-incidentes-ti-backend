// [Evelyn · T15 · GET /api/categorias y GET /api/usuarios]
import { Router } from 'express';
import { getCategorias, getUsuarios } from '../controllers/catalogos.controller.js';

const router = Router();

router.get('/categorias', getCategorias);
router.get('/usuarios', getUsuarios);

export default router;
