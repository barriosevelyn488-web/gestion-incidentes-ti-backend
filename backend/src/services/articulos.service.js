// [Majo · T16 · Reglas de negocio de la base de conocimiento (RF02)]
import {
  actualizarArticulo,
  buscarArticuloPorId,
  insertarArticulo,
  listarArticulos,
} from '../models/articulo.model.js';
import { buscarCategoriaPorId } from '../models/categoria.model.js';
import { AppError } from '../utils/AppError.js';

async function exigirCategoria(categoriaId) {
  if (categoriaId === null) return;
  if (!(await buscarCategoriaPorId(categoriaId))) {
    throw new AppError(422, 'INVALID_REFERENCE', `La categoría #${categoriaId} no existe`, [
      { field: 'categoria_id', message: 'Categoría inexistente' },
    ]);
  }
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
  return buscarArticuloPorId(id);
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
  return buscarArticuloPorId(id);
}
