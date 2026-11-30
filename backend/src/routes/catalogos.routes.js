// Autora: Evelyn Barrios
import { Router } from 'express';
import { catalogosController } from '../controllers/catalogos.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/categorias', requireAuth, catalogosController.getCategorias);
router.get('/usuarios', requireAuth, catalogosController.getUsuarios);

export default router;
