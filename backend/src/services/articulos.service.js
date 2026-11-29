// [Majo · T16·T19 · Reglas de negocio de la base de conocimiento (RF02/RF03)]
import {
  actualizarArticulo,
  actualizarEstadoArticulo,
  buscarArticuloPorId,
  insertarArticulo,
  listarArticulos,
} from '../models/articulo.model.js';
import { buscarCategoriaPorId } from '../models/categoria.model.js';
import { AppError } from '../utils/AppError.js';
import { sincronizarArticulo } from './indexacion.service.js';

async function exigirCategoria(categoriaId) {
  if (categoriaId === null) return;
  if (!(await buscarCategoriaPorId(categoriaId))) {
    throw new AppError(422, 'INVALID_REFERENCE', `La categoría #${categoriaId} no existe`, [
      { field: 'categoria_id', message: 'Categoría inexistente' },
    ]);
  }
}

// Guardar primero y sincronizar después. Se relee para devolver el indexado_en vigente.
async function sincronizarYDevolver(id, anterior = null) {
  const indexacion = await sincronizarArticulo(await buscarArticuloPorId(id), anterior);
  return { articulo: await buscarArticuloPorId(id), indexacion };
}

const camposDeTexto = ({ titulo, problema, sintomas, causa, solucion }) => ({
  titulo,
  problema,
  sintomas,
  causa,
  solucion,
});

export function consultarArticulos(query = {}) {
  return listarArticulos({
    estado: query.estado || undefined,
    verificado: query.verificado ? query.verificado === 'true' : undefined,
    categoriaId: query.categoria_id ? Number(query.categoria_id) : undefined,
    q: query.q ? String(query.q).trim() : undefined,
  });
}

export async function obtenerArticulo(id) {
  const articulo = await buscarArticuloPorId(id);
  if (!articulo) {
    throw new AppError(404, 'NOT_FOUND', `No se encontró el artículo #${id}`);
  }
  return articulo;
}

export async function crearArticulo(datos) {
  const categoriaId = datos.categoria_id ?? null;
  await exigirCategoria(categoriaId);

  const id = await insertarArticulo({
    ...camposDeTexto(datos),
    categoriaId,
    estado: datos.estado ?? 'Borrador',
    verificado: datos.verificado ?? false,
  });
  return sincronizarYDevolver(id);
}

// Al editar, lo que no se envía (categoría, estado, verificado) se conserva:
// así una edición de texto no devuelve por accidente un artículo activo a borrador.
export async function editarArticulo(id, datos) {
  const actual = await obtenerArticulo(id);
  const categoriaId =
    datos.categoria_id === undefined ? (actual.categoria?.id ?? null) : datos.categoria_id;
  await exigirCategoria(categoriaId);

  await actualizarArticulo(id, {
    ...camposDeTexto(datos),
    categoriaId,
    estado: datos.estado ?? actual.estado,
    verificado: datos.verificado ?? actual.verificado,
  });
  return sincronizarYDevolver(id, actual);
}

export async function cambiarEstadoArticulo(id, { estado, verificado }) {
  const actual = await obtenerArticulo(id);
  await actualizarEstadoArticulo(id, {
    estado,
    verificado: verificado ?? actual.verificado,
  });
  return sincronizarYDevolver(id, actual);
}
