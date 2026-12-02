// Autora: Evelyn Barrios
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { BaseService } from './base.service.js';
import { config } from '../config/config.js';
import { usuarioModel as defaultUsuarioModel } from '../models/usuario.model.js';

const HASH_FALSO = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8.s0wFZbrGq3hH0z0YxWZ7p6Z6Zc6e';

export class AuthService extends BaseService {
  constructor(usuarioModel = defaultUsuarioModel) {
    super();
    this.usuarioModel = usuarioModel;
  }

  firmarToken(usuario) {
    return jwt.sign(
      {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        area: usuario.area,
        rol: usuario.rol || 'USUARIO',
      },
      config.auth.jwtSecret,
      { algorithm: config.auth.algoritmo, expiresIn: config.auth.expiresIn }
    );
  }

  async login({ correo, password }) {
    const correoLimpio = String(correo || '').trim().toLowerCase();
    const usuarioDb = await this.usuarioModel.buscarPorCorreo(correoLimpio);

    // Se compara siempre contra un hash, aunque el correo no exista, para que el tiempo de respuesta no revele qué cuentas existen.
    const hash = usuarioDb?.password_hash || HASH_FALSO;
    const coincide = await bcrypt.compare(String(password || ''), hash);
    if (!usuarioDb || !usuarioDb.password_hash || !coincide) {
      throw this.crearError(401, 'UNAUTHENTICATED', 'Correo o contraseña incorrectos');
    }

    // Se revisa después de la clave para no revelar qué correos existen.
    if (usuarioDb.activo !== undefined && Number(usuarioDb.activo) === 0) {
      throw this.crearError(403, 'ACCOUNT_DISABLED', 'Tu cuenta está desactivada; contacta a soporte');
    }

    const usuario = {
      id: usuarioDb.id,
      nombre: usuarioDb.nombre,
      correo: usuarioDb.correo,
      area: usuarioDb.area,
      rol: usuarioDb.rol || 'USUARIO',
    };

    const token = this.firmarToken(usuario);
    return { usuario, token };
  }

  async registrar({ nombre, correo, area, password }) {
    const correoLimpio = String(correo || '').trim().toLowerCase();
    const existente = await this.usuarioModel.buscarPorCorreo(correoLimpio);

    if (existente) {
      throw this.crearError(409, 'CONFLICT', 'Ya existe una cuenta registrada con ese correo');
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const usuario = await this.usuarioModel.crear({
      nombre: String(nombre).trim(),
      correo: correoLimpio,
      area: String(area).trim(),
      passwordHash,
      rol: 'USUARIO',
    });

    const token = this.firmarToken(usuario);
    return { usuario, token };
  }

  async obtenerPerfil(usuarioId) {
    const perfil = await this.usuarioModel.buscarPerfilPorId(Number(usuarioId));
    if (!perfil) {
      throw this.crearError(404, 'NOT_FOUND', 'No se encontró el usuario autenticado');
    }
    return perfil;
  }
}

export const authService = new AuthService();
export default AuthService;
