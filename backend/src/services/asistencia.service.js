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
    const tamano = Math.max(1, config.rag.loteReindexado);
    const total = { indexados: 0, eliminados: 0, errores: [] };

    // Por lotes y con una pausa entre ellos: así no se supera el límite de peticiones por minuto de Gemini.
    for (let inicio = 0; inicio < articulos.length; inicio += tamano) {
      if (inicio > 0 && config.rag.pausaReindexadoMs > 0) await this.pausar(config.rag.pausaReindexadoMs);
      const parcial = await this.reindexarLote(articulos.slice(inicio, inicio + tamano));
      total.indexados += parcial.indexados;
      total.eliminados += parcial.eliminados;
      total.errores.push(...parcial.errores);
    }

    // Solo se marcan como indexados si todo salió bien: con errores quedan pendientes para reintentar.
    if (total.errores.length === 0) await this.consultaModel.marcarActivosComoIndexados();
    return total;
  }

  pausar(ms) {
    return new Promise((resolver) => setTimeout(resolver, ms));
  }

  async reindexarLote(lote) {
    let respuestaN8n;
    try {
      respuestaN8n = await this.n8nClient.syncArticulos(lote);
    } catch (error) {
      console.error('Reindexación con n8n fallida:', error.message);
      throw this.crearError(502, 'UPSTREAM_ERROR', 'No fue posible completar la reindexación con n8n. Revisa los registros del servidor.');
    }

    if (!respuestaN8n || respuestaN8n.ok === false) {
      const detalle = respuestaN8n?.detalle || respuestaN8n?.mensaje || 'El flujo de indexación reportó un error';
      throw this.crearError(502, 'UPSTREAM_ERROR', detalle);
    }

    return {
      indexados: Number(respuestaN8n.indexados ?? 0),
      eliminados: Number(respuestaN8n.eliminados ?? 0),
      errores: Array.isArray(respuestaN8n.errores) ? respuestaN8n.errores : [],
    };
  }

  async solicitarAsistencia(incidenteId, body = {}, usuarioActual = null) {
    const idNum = Number(incidenteId);
    const incidente = await this.incidenteModel.buscarPorId(idNum);

    if (!incidente) {
      throw this.crearError(404, 'NOT_FOUND', `No existe un incidente con id ${idNum}`);
    }

    if (
      config.auth.enabled &&
      usuarioActual?.rol === 'USUARIO' &&
      Number(incidente.usuario?.id) !== Number(usuarioActual.id)
    ) {
      throw this.crearError(403, 'FORBIDDEN', 'Solo puedes consultar el asistente sobre tus propios incidentes');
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

    let preguntaExplicita = '';
    if (body.pregunta !== undefined && body.pregunta !== null) {
      preguntaExplicita = String(body.pregunta).trim();
      if (!preguntaExplicita) {
        throw this.crearError(400, 'VALIDATION_ERROR', 'La consulta no puede estar vacía', [
          { field: 'pregunta', message: 'La pregunta no puede estar vacía ni contener solo espacios' },
        ]);
      }
    }

    const preguntaPorDefecto = '¿Qué pasos técnicos debo aplicar para resolver este incidente?';
    const pregunta = preguntaExplicita || preguntaPorDefecto;

    const consultaId = await this.consultaModel.crearPendiente(idNum, pregunta);

    let resultadoN8n;
    try {
      resultadoN8n = await this.n8nClient.ragAssist({
        consulta_id: consultaId,
        incidente_id: incidente.id,
        titulo: incidente.titulo,
        descripcion: descripcionLimpia,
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
      const detalleError =
        resultadoN8n?.mensaje ||
        resultadoN8n?.detalle ||
        resultadoN8n?.codigo_error ||
        'n8n reportó un error procesando la asistencia';
      await this.consultaModel.actualizarEstado(consultaId, 'Error', detalleError);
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

      const valorSimilitud = fuente.score ?? fuente.similitud;
      const sim = Number(valorSimilitud);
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

    const origenSolucion =
      resultadoN8n.solucion_sugerida ?? resultadoN8n.respuesta?.solucion_sugerida ?? '';
    const textoRespuesta = String(origenSolucion).trim();

    if (textoRespuesta === 'SIN_INFORMACION') {
      await this.consultaModel.actualizarEstado(consultaId, 'Sin resultados', null);
      return this.consultaModel.obtenerPorId(consultaId);
    }

    const origenPasos = Array.isArray(resultadoN8n.pasos)
      ? resultadoN8n.pasos
      : resultadoN8n.respuesta?.pasos;
    const pasos = Array.isArray(origenPasos)
      ? origenPasos.map((p) => String(p).trim()).filter(Boolean)
      : [];

    if (!textoRespuesta) {
      await this.consultaModel.actualizarEstado(
        consultaId,
        'Error',
        'n8n devolvió una respuesta vacía pese a reportar fuentes'
      );
      return this.consultaModel.obtenerPorId(consultaId);
    }

    try {
      await this.respuestaModel.guardarRespuestaConFuentes({
        consultaId,
        textoRespuesta,
        pasos,
        fuentes: fuentesLimpias,
      });
    } catch (error) {
      await this.consultaModel.actualizarEstado(
        consultaId,
        'Error',
        `Fallo al guardar respuesta RAG: ${error.message}`
      );
    }

    return this.consultaModel.obtenerPorId(consultaId);
  }
}

export const asistenciaService = new AsistenciaService();
export default AsistenciaService;
