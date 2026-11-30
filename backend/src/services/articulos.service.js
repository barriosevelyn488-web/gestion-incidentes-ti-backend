// [Majo · T16·T19 · Reglas de negocio de la base de conocimiento (RF02/RF03)]
import { BaseService } from './base.service.js';
import { indexacionService as servicioIndexacion } from './indexacion.service.js';
import { articuloModel as modeloArticulos } from '../models/articulo.model.js';
import { categoriaModel as modeloCategorias } from '../models/categoria.model.js';

export class ArticulosService extends BaseService {
  constructor(
    articuloModel = modeloArticulos,
    categoriaModel = modeloCategorias,
    indexacionService = servicioIndexacion,
  ) {
    super();
    this.articuloModel = articuloModel;
    this.categoriaModel = categoriaModel;
    this.indexacionService = indexacionService;
  }

  listar(query = {}) {
    return this.articuloModel.listar({
      estado: query.estado || undefined,
      verificado: query.verificado ? query.verificado === 'true' : undefined,
      categoriaId: query.categoria_id ? Number(query.categoria_id) : undefined,
      q: query.q ? String(query.q).trim() : undefined,
    });
  }

  async obtenerPorId(id) {
    const articulo = await this.articuloModel.buscarPorId(id);
    if (!articulo) {
      throw this.crearError(404, 'NOT_FOUND', `No se encontró el artículo #${id}`);
    }
    return articulo;
  }

  async crear(datos) {
    const categoriaId = datos.categoria_id ?? null;
    await this.exigirCategoria(categoriaId);

    const id = await this.articuloModel.insertar({
      ...this.camposDeTexto(datos),
      categoriaId,
      estado: datos.estado ?? 'Borrador',
      verificado: datos.verificado ?? false,
    });
    return this.sincronizarYDevolver(id);
  }

  // Al editar, lo que no se envía (categoría, estado, verificado) se conserva:
  // así una edición de texto no devuelve por accidente un artículo activo a borrador.
  async editar(id, datos) {
    const actual = await this.obtenerPorId(id);
    const categoriaId =
      datos.categoria_id === undefined ? (actual.categoria?.id ?? null) : datos.categoria_id;
    await this.exigirCategoria(categoriaId);

    await this.articuloModel.actualizar(id, {
      ...this.camposDeTexto(datos),
      categoriaId,
      estado: datos.estado ?? actual.estado,
      verificado: datos.verificado ?? actual.verificado,
    });
    return this.sincronizarYDevolver(id, actual);
  }

  async cambiarEstado(id, { estado, verificado }) {
    const actual = await this.obtenerPorId(id);
    await this.articuloModel.actualizarEstado(id, {
      estado,
      verificado: verificado ?? actual.verificado,
    });
    return this.sincronizarYDevolver(id, actual);
  }

  async exigirCategoria(categoriaId) {
    if (categoriaId === null) return;
    if (!(await this.categoriaModel.buscarPorId(categoriaId))) {
      throw this.crearError(422, 'INVALID_REFERENCE', `La categoría #${categoriaId} no existe`, [
        { field: 'categoria_id', message: 'Categoría inexistente' },
      ]);
    }
  }

  // Guardar primero y sincronizar después. Se relee para devolver el indexado_en vigente.
  async sincronizarYDevolver(id, anterior = null) {
    const guardado = await this.articuloModel.buscarPorId(id);
    const indexacion = await this.indexacionService.sincronizar(guardado, anterior);
    return { articulo: await this.articuloModel.buscarPorId(id), indexacion };
  }

  camposDeTexto({ titulo, problema, sintomas, causa, solucion }) {
    return { titulo, problema, sintomas, causa, solucion };
  }
}

export const articulosService = new ArticulosService();
export default ArticulosService;
