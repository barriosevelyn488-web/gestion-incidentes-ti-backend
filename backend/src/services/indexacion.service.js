// [Majo · T19 · Sincroniza un artículo con el Flujo 1 y registra indexado_en]
import { BaseService } from './base.service.js';
import { n8nClient as clienteN8n } from '../clients/n8n.client.js';
import { articuloModel as modeloArticulos } from '../models/articulo.model.js';

export class IndexacionService extends BaseService {
  // Las dependencias se reciben: en las pruebas se sustituyen sin red ni base de datos.
  constructor(n8nClient = clienteN8n, articuloModel = modeloArticulos) {
    super();
    this.n8nClient = n8nClient;
    this.articuloModel = articuloModel;
  }

  // Devuelve 'ok', 'pendiente' o 'no_aplica'. Nunca lanza por un fallo de n8n:
  // el artículo ya está guardado y no se debe perder.
  async sincronizar(articulo, anterior = null) {
    if (!this.requiereAviso(articulo, anterior)) return 'no_aplica';
    if (!(await this.enviar(articulo))) return 'pendiente';

    // indexado_en con fecha si quedó en Qdrant; NULL si se eliminó.
    await this.articuloModel.guardarIndexadoEn(articulo.id, articulo.esIndexable());
    return 'ok';
  }

  // Hay que avisar si debe estar en Qdrant o si pudo haber quedado allí.
  requiereAviso(articulo, anterior) {
    return (
      articulo.esIndexable() ||
      Boolean(articulo.indexado_en) ||
      Boolean(anterior?.esIndexable())
    );
  }

  async enviar(articulo) {
    try {
      const respuesta = await this.n8nClient.syncArticulo(articulo.paraN8n());
      return respuesta?.ok === true && !(respuesta.errores?.length > 0);
    } catch (error) {
      // Queda pendiente; el aviso deja rastro del motivo.
      console.warn(`Artículo #${articulo.id} sin indexar: ${error.code ?? ''} ${error.message}`);
      return false;
    }
  }
}

export const indexacionService = new IndexacionService();
export default IndexacionService;
