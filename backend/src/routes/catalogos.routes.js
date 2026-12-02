// Autora: Evelyn Barrios
import { Router } from 'express';
import { catalogosController } from '../controllers/catalogos.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/roles.js';

const router = Router();

router.get('/categorias', requireAuth, catalogosController.getCategorias);
// Solo soporte necesita el directorio de personal (nombre, correo y área).
router.get('/usuarios', requireAuth, requireAdmin, catalogosController.getUsuarios);

export default router;
