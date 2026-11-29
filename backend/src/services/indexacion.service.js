// [Majo · T19 · Arma el lote para kb-index y guarda indexado_en]
import { syncArticulo } from '../clients/n8n.client.js';
import { guardarIndexadoEn } from '../models/articulo.model.js';

export const esIndexable = (articulo) => articulo.estado === 'Activo' && articulo.verificado;

// Forma que espera el Flujo 1 (docs/CONTRATOS_N8N.md).
const paraN8n = (articulo) => ({
  id: articulo.id,
  titulo: articulo.titulo,
  problema: articulo.problema,
  sintomas: articulo.sintomas,
  causa: articulo.causa,
  solucion: articulo.solucion,
  categoria: articulo.categoria?.nombre ?? 'General',
  estado: articulo.estado,
  verificado: articulo.verificado,
});

export function crearServicioIndexacion({
  enviar = syncArticulo,
  marcar = guardarIndexadoEn,
} = {}) {
  // Devuelve 'ok', 'pendiente' o 'no_aplica'. Nunca lanza por un fallo de n8n:
  // el artículo ya está guardado y no se debe perder.
  return async function sincronizarArticulo(articulo, anterior = null) {
    const indexable = esIndexable(articulo);
    const pudoEstarEnQdrant =
      Boolean(articulo.indexado_en) || (anterior !== null && esIndexable(anterior));
    if (!indexable && !pudoEstarEnQdrant) return 'no_aplica';

    try {
      const respuesta = await enviar(paraN8n(articulo));
      if (respuesta?.ok !== true || respuesta.errores?.length > 0) return 'pendiente';
    } catch {
      return 'pendiente';
    }

    // indexado_en con fecha si quedó en Qdrant; NULL si se eliminó.
    await marcar(articulo.id, indexable);
    return 'ok';
  };
}

export const sincronizarArticulo = crearServicioIndexacion();
