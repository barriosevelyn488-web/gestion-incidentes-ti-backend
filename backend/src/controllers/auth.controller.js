// Autora: Evelyn Barrios
import { BaseController } from './base.controller.js';
import { config } from '../config/config.js';
import { authService as defaultAuthService } from '../services/auth.service.js';

export class AuthController extends BaseController {
  constructor(authService = defaultAuthService) {
    super();
    this.authService = authService;
  }

  opcionesCookie() {
    const esProd = config.nodeEnv === 'production';
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: esProd,
      maxAge: 8 * 60 * 60 * 1000,
      path: '/',
    };
  }

  login = async (req, res, next) => {
    try {
      const { usuario, token } = await this.authService.login(req.body);
      res.cookie(config.auth.cookieName, token, this.opcionesCookie());
      return this.sendSuccess(res, { usuario });
    } catch (error) {
      this.handleError(next, error);
    }
  };

  register = async (req, res, next) => {
    try {
      const { usuario, token } = await this.authService.registrar(req.body);
      res.cookie(config.auth.cookieName, token, this.opcionesCookie());
      return this.sendCreated(res, { usuario });
    } catch (error) {
      this.handleError(next, error);
    }
  };

  logout = async (_req, res, next) => {
    try {
      res.clearCookie(config.auth.cookieName, { path: '/' });
      return this.sendSuccess(res, { cerrado: true });
    } catch (error) {
      this.handleError(next, error);
    }
  };

  me = async (req, res, next) => {
    try {
      if (!config.auth.enabled) {
        return this.sendSuccess(res, {
          authEnabled: false,
          usuario: { id: 1, nombre: 'Soporte TI (Modo abierto)', area: 'Soporte TI', rol: 'ADMIN' },
        });
      }
      const perfil = await this.authService.obtenerPerfil(req.user.id);
      return this.sendSuccess(res, { authEnabled: true, usuario: perfil });
    } catch (error) {
      this.handleError(next, error);
    }
  };
}

export const authController = new AuthController();
export default AuthController;
