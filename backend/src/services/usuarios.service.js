// Autora: Evelyn Barrios
// Gestión de usuarios desde el panel del admin (docs/DISENO_TICKETS_KANBAN.md §7).
import bcrypt from 'bcryptjs';
import { BaseService } from './base.service.js';
import { usuarioModel as defaultUsuarioModel } from '../models/usuario.model.js';

export class UsuariosService extends BaseService {
  constructor(usuarioModel = defaultUsuarioModel) {
    super();
    this.usuarioModel = usuarioModel;
  }

  async listar(query = {}) {
    return this.usuarioModel.listarAdmin({
      q: query.q ? String(query.q).trim() : null,
      rol: query.rol || null,
      activo: typeof query.activo === 'boolean' ? query.activo : null,
    });
  }

  async crear({ nombre, correo, area, password, rol = 'USUARIO' }) {
    const correoLimpio = String(correo).trim().toLowerCase();
    if (await this.usuarioModel.buscarPorCorreo(correoLimpio)) {
      throw this.crearError(409, 'CONFLICT', 'Ya existe una cuenta registrada con ese correo');
    }

    const creado = await this.usuarioModel.crear({
      nombre: String(nombre).trim(),
      correo: correoLimpio,
      area: String(area).trim(),
      passwordHash: await bcrypt.hash(String(password), 10),
      rol,
    });
    return this.usuarioModel.buscarAdminPorId(creado.id);
  }

  async actualizar(id, body, usuarioActual = null) {
    const usuarioId = Number(id);
    const existente = await this.usuarioModel.buscarAdminPorId(usuarioId);
    if (!existente) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un usuario con id ${usuarioId}`);
    }

    const esElMismo = Number(usuarioActual?.id) === usuarioId;
    if (esElMismo && (body.activo === false || (body.rol && body.rol !== 'ADMIN'))) {
      throw this.crearError(
        422,
        'SELF_LOCKOUT',
        'No puedes desactivar tu propia cuenta ni quitarte el rol de administrador'
      );
    }

    const campos = {};
    if (body.nombre !== undefined) campos.nombre = String(body.nombre).trim();
    if (body.area !== undefined) campos.area = String(body.area).trim();
    if (body.rol !== undefined) campos.rol = body.rol;
    if (body.activo !== undefined) campos.activo = Boolean(body.activo);
    if (body.password !== undefined) campos.passwordHash = await bcrypt.hash(String(body.password), 10);

    await this.usuarioModel.actualizar(usuarioId, campos);
    return this.usuarioModel.buscarAdminPorId(usuarioId);
  }

  /**
   * Borra un usuario sin tickets. Si tiene tickets, la llave foránea lo impide:
   * se responde 409 para que el admin lo desactive en su lugar.
   */
  async eliminar(id, usuarioActual = null) {
    const usuarioId = Number(id);
    const existente = await this.usuarioModel.buscarAdminPorId(usuarioId);
    if (!existente) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un usuario con id ${usuarioId}`);
    }
    if (Number(usuarioActual?.id) === usuarioId) {
      throw this.crearError(422, 'SELF_LOCKOUT', 'No puedes eliminar tu propia cuenta');
    }
    if (existente.total_incidentes > 0) {
      throw this.crearError(
        409,
        'CONFLICT',
        `El usuario tiene ${existente.total_incidentes} ticket(s); desactívalo en lugar de eliminarlo`
      );
    }
    await this.usuarioModel.eliminar(usuarioId);
    return { id: usuarioId, eliminado: true };
  }
}

export const usuariosService = new UsuariosService();
export default UsuariosService;
