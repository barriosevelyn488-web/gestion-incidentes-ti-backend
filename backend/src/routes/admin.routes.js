// Autora: Evelyn Barrios
// Panel del admin. Se monta en /api/admin con requireAuth + requireAdmin (routes/index.js).
import { Router } from 'express';
import { usuariosController } from '../controllers/usuarios.controller.js';
import { validarCampos } from '../middlewares/validate.js';
import {
  validarActualizarUsuario,
  validarCrearUsuario,
  validarIdUsuario,
  validarListadoUsuarios,
} from '../validators/usuarios.validator.js';

const router = Router();

router.get('/usuarios', validarListadoUsuarios, validarCampos, usuariosController.getUsuarios);
router.post('/usuarios', validarCrearUsuario, validarCampos, usuariosController.postUsuario);
router.patch('/usuarios/:id', validarActualizarUsuario, validarCampos, usuariosController.patchUsuario);
router.delete('/usuarios/:id', validarIdUsuario, validarCampos, usuariosController.deleteUsuario);

export default router;
