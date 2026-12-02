// Autora: Evelyn Barrios
import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validarCampos } from '../middlewares/validate.js';
import { loginRateLimit } from '../middlewares/rateLimit.js';
import { validarLogin, validarRegistro } from '../validators/auth.validator.js';
import { AppError } from '../utils/AppError.js';

const router = Router();

router.post('/login', loginRateLimit, validarLogin, validarCampos, authController.login);
// Las cuentas las crea soporte desde /admin/usuarios. El registro abierto solo con REGISTRO_PUBLICO=true.
const registroPublico = (_req, _res, next) =>
  process.env.REGISTRO_PUBLICO === 'true'
    ? next()
    : next(new AppError(403, 'FORBIDDEN', 'El registro abierto está desactivado; pide tu cuenta a soporte'));

router.post('/register', registroPublico, loginRateLimit, validarRegistro, validarCampos, authController.register);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);

export default router;
