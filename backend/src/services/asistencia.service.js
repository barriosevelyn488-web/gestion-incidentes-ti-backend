// Autora: Evelyn Barrios
import { BaseService } from './base.service.js';
import { n8nClient as defaultN8nClient } from '../clients/n8n.client.js';
import { config } from '../config/config.js';
import { consultaModel as defaultConsultaModel } from '../models/consulta.model.js';
import { incidenteModel as defaultIncidenteModel } from '../models/incidente.model.js';
import { respuestaModel as defaultRespuestaModel } from '../models/respuesta.model.js';

export class AsistenciaService extends BaseService {
  constructor(
    incidenteModel = defaultIncidenteModel,
    consultaModel = defaultConsultaModel,
    respuestaModel = defaultRespuestaModel,
    n8nClient = defaultN8nClient
  ) {
    super();
    this.incidenteModel = incidenteModel;
    this.consultaModel = consultaModel;
    this.respuestaModel = respuestaModel;
    this.n8nClient = n8nClient;
  }

  async reindexarConocimiento() {
    const articulos = await this.consultaModel.listarArticulosParaReindexar();

    let respuestaN8n;
    try {
      respuestaN8n = await this.n8nClient.syncArticulos(articulos);
    } catch (error) {
      throw this.crearError(
        502,
        'UPSTREAM_AI_ERROR',
        `No fue posible completar la reindexación con n8n: ${error.message}`
      );
    }

    await this.consultaModel.marcarActivosComoIndexados();

    return {
      enviados: articulos.length,
      indexados: Number(respuestaN8n?.indexados ?? 0),
      eliminados: Number(respuestaN8n?.eliminados ?? 0),
      errores: Array.isArray(respuestaN8n?.errores) ? respuestaN8n.errores : [],
    };
  }

  async solicitarAsistencia(incidenteId, body = {}) {
    const idNum = Number(incidenteId);
    const incidente = await this.incidenteModel.buscarPorId(idNum);

    if (!incidente) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un incidente con id ${idNum}`);
    }

    const descripcionLimpia = String(incidente.descripcion ?? '').trim();
    if (!descripcionLimpia) {
      throw this.crearError(
        400,
        'VALIDATION_ERROR',
        'La descripción del incidente no puede estar vacía para consultar el asistente',
        [{ field: 'descripcion', message: 'La descripción del incidente está vacía' }]
      );
    }

    const pregunta =
      body.pregunta !== undefined
        ? String(body.pregunta).trim()
        : `${incidente.titulo}. ${descripcionLimpia}`;

    if (!pregunta) {
      throw this.crearError(400, 'VALIDATION_ERROR', 'La consulta no puede estar vacía', [
        { field: 'pregunta', message: 'La pregunta no puede estar vacía ni contener solo espacios' },
      ]);
    }

    const consultaId = await this.consultaModel.crearPendiente(idNum, pregunta);

    let resultadoN8n;
    try {
      resultadoN8n = await this.n8nClient.ragAssist({
        consulta_id: consultaId,
        incidente: {
          id: incidente.id,
          titulo: incidente.titulo,
          descripcion: descripcionLimpia,
          categoria: incidente.categoria?.nombre || 'General',
          prioridad: incidente.prioridad,
        },
        pregunta,
        top_k: config.rag.topK,
        score_threshold: config.rag.scoreThreshold,
      });
    } catch (error) {
      await this.consultaModel.actualizarEstado(
        consultaId,
        'Error',
        `${error.code || 'N8N_ERROR'}: ${error.message}`
      );
      return this.consultaModel.obtenerPorId(consultaId);
    }

    if (!resultadoN8n || resultadoN8n.ok === false || resultadoN8n.estado === 'Error') {
      await this.consultaModel.actualizarEstado(
        consultaId,
        'Error',
        resultadoN8n?.mensaje || 'n8n reportó un error procesando la asistencia'
      );
      return this.consultaModel.obtenerPorId(consultaId);
    }

    if (resultadoN8n.estado === 'Sin resultados') {
      await this.consultaModel.actualizarEstado(consultaId, 'Sin resultados', null);
      return this.consultaModel.obtenerPorId(consultaId);
    }

    const fuentesRecibidas = Array.isArray(resultadoN8n.fuentes) ? resultadoN8n.fuentes : [];
    const idsRecibidos = fuentesRecibidas.map((f) => Number(f.articulo_id));
    const articulosValidos = await this.consultaModel.buscarArticulosValidos(idsRecibidos);

    const fuentesLimpias = [];
    const yaAgregados = [];

    for (const fuente of fuentesRecibidas) {
      const artId = Number(fuente.articulo_id);
      const existeActivo = articulosValidos.find((a) => Number(a.id) === artId);

      if (!existeActivo || yaAgregados.includes(artId)) continue;
      yaAgregados.push(artId);

      const sim = Number(fuente.similitud);
      const similitudSegura = Number.isFinite(sim) ? Math.min(1, Math.max(0, sim)) : 0;

      fuentesLimpias.push({
        articulo_id: artId,
        similitud: similitudSegura,
      });
    }

    if (fuentesLimpias.length === 0) {
      await this.consultaModel.actualizarEstado(consultaId, 'Sin resultados', null);
      return this.consultaModel.obtenerPorId(consultaId);
    }

    const textoRespuesta = String(resultadoN8n.respuesta?.solucion_sugerida || '').trim();
    const pasos = Array.isArray(resultadoN8n.respuesta?.pasos)
      ? resultadoN8n.respuesta.pasos.map((p) => String(p))
      : [];

    if (!textoRespuesta) {
      await this.consultaModel.actualizarEstado(
        consultaId,
        'Error',
        'n8n devolvió una respuesta vacía pese a reportar fuentes'
      );
      return this.consultaModel.obtenerPorId(consultaId);
    }

    await this.respuestaModel.guardarRespuestaConFuentes({
      consultaId,
      textoRespuesta,
      pasos,
      fuentes: fuentesLimpias,
    });

    return this.consultaModel.obtenerPorId(consultaId);
  }
}

export const asistenciaService = new AsistenciaService();
export default AsistenciaService;
