// Autora: Evelyn Barrios
import { Router } from 'express';
import { catalogosController } from '../controllers/catalogos.controller.js';

const router = Router();

router.get('/categorias', catalogosController.getCategorias);
router.get('/usuarios', catalogosController.getUsuarios);

export default router;
