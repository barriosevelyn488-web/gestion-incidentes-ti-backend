// Autora: Evelyn Barrios
import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validarCampos } from '../middlewares/validate.js';
import { loginRateLimit } from '../middlewares/rateLimit.js';
import { validarLogin, validarRegistro } from '../validators/auth.validator.js';

const router = Router();

router.post('/login', loginRateLimit, validarLogin, validarCampos, authController.login);
router.post('/register', loginRateLimit, validarRegistro, validarCampos, authController.register);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);

export default router;
