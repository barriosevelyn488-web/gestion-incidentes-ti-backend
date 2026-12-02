// [Majo · Asistente · Pregunta general sin incidente]
// El asistente del avatar: la persona escribe su duda y se responde solo con la base de
// conocimiento de la empresa (n8n + Qdrant). No se guarda en consultas_ia, que pertenece a un incidente.
import { BaseService } from './base.service.js';
import { n8nClient as defaultN8nClient } from '../clients/n8n.client.js';
import { config } from '../config/config.js';
import { consultaModel as defaultConsultaModel } from '../models/consulta.model.js';
import { ModeracionPregunta, MENSAJES, TIPO } from './moderacionPregunta.js';

export class AsistenteGeneralService extends BaseService {
  constructor(
    n8nClient = defaultN8nClient,
    consultaModel = defaultConsultaModel,
    moderacion = new ModeracionPregunta(),
  ) {
    super();
    this.n8nClient = n8nClient;
    this.consultaModel = consultaModel;
    this.moderacion = moderacion;
  }

  respuesta(estado, pregunta, mensaje, cuerpo = null, fuentes = []) {
    return { estado, pregunta, respuesta: cuerpo, fuentes, mensaje };
  }

  async preguntar(pregunta) {
    const texto = String(pregunta).trim();
    const tipo = this.moderacion.evaluar(texto);

    if (tipo === TIPO.INAPROPIADA) return this.respuesta('Sin resultados', texto, MENSAJES.inapropiada);
    if (tipo === TIPO.SALUDO || tipo === TIPO.AGRADECIMIENTO) {
      const mensaje = tipo === TIPO.SALUDO ? MENSAJES.saludo : MENSAJES.agradecimiento;
      return this.respuesta('Respondida', texto, null, { solucion_sugerida: mensaje, pasos: [] });
    }

    let resultado;
    try {
      resultado = await this.n8nClient.ragAssist({
        consulta_id: 0,
        incidente_id: 0,
        titulo: '',
        descripcion: '',
        pregunta: texto,
        top_k: config.rag.topK,
        score_threshold: config.rag.scoreThreshold,
      });
    } catch {
      return this.respuesta('Error', texto, MENSAJES.error);
    }

    if (!resultado || resultado.ok === false || resultado.estado === 'Error') {
      return this.respuesta('Error', texto, MENSAJES.error);
    }
    if (resultado.estado === 'Sin resultados') return this.respuesta('Sin resultados', texto, MENSAJES.sinResultados);

    const fuentes = await this.fuentesValidas(resultado.fuentes);
    const solucion = String(resultado.solucion_sugerida ?? '').trim();
    if (fuentes.length === 0 || !solucion || solucion === 'SIN_INFORMACION') {
      return this.respuesta('Sin resultados', texto, MENSAJES.sinResultados);
    }

    const pasos = Array.isArray(resultado.pasos) ? resultado.pasos.map((p) => String(p).trim()).filter(Boolean) : [];
    return this.respuesta('Respondida', texto, null, { solucion_sugerida: solucion, pasos }, fuentes);
  }

  // Solo cuentan los artículos que siguen Activos y verificados en MySQL.
  async fuentesValidas(recibidas) {
    const lista = Array.isArray(recibidas) ? recibidas : [];
    const validos = await this.consultaModel.buscarArticulosValidos(lista.map((f) => Number(f.articulo_id)));
    const unicos = new Map();
    for (const fuente of lista) {
      const articulo = validos.find((a) => Number(a.id) === Number(fuente.articulo_id));
      if (!articulo || unicos.has(articulo.id)) continue;
      const similitud = Number(fuente.score ?? fuente.similitud);
      unicos.set(articulo.id, {
        articulo_id: Number(articulo.id),
        titulo: articulo.titulo,
        similitud: Number.isFinite(similitud) ? Math.min(1, Math.max(0, similitud)) : 0,
      });
    }
    return [...unicos.values()];
  }
}

export const asistenteGeneralService = new AsistenteGeneralService();
export default AsistenteGeneralService;
