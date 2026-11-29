// [Evelyn · T28 · ORQUESTADOR RAG: valida, registra Pendiente, llama n8n, filtra fuentes y persiste en transacción]
import { ragAssist, syncArticulos } from '../clients/n8n.client.js';
import { conTransaccion } from '../config/db.js';
import { env } from '../config/env.js';
import {
  actualizarEstadoConsulta,
  crearConsultaPendiente,
  filtrarArticulosActivosVerificados,
  listarArticulosParaReindexacion,
  marcarArticulosActivosComoIndexados,
  obtenerConsultaCompletaPorId,
} from '../models/consulta.model.js';
import { buscarIncidentePorId } from '../models/incidente.model.js';
import { guardarRespuestaYFuentesTx } from '../models/respuesta.model.js';
import { AppError } from '../utils/AppError.js';

/**
 * T18 · Envía el catálogo completo de artículos al Flujo 1 de n8n para sincronizar Qdrant.
 */
export async function ejecutarReindexacionMasiva() {
  const articulos = await listarArticulosParaReindexacion();
  const rtaN8n = await syncArticulos(articulos);

  if (rtaN8n?.ok === false) {
    throw new AppError(
      502,
      'UPSTREAM_ERROR',
      rtaN8n.detalle || rtaN8n.mensaje || 'El flujo de indexación en n8n reportó un error',
    );
  }

  await marcarArticulosActivosComoIndexados();

  return {
    indexados: Number(rtaN8n?.indexados ?? 0),
    eliminados: Number(rtaN8n?.eliminados ?? 0),
    errores: Array.isArray(rtaN8n?.errores) ? rtaN8n.errores : [],
  };
}

/**
 * T28 · Pasarela única hacia n8n para búsqueda semántica (RF04) y asistencia RAG (RF05).
 */
export async function solicitarAsistenciaRag(incidenteId, body = {}) {
  // 1. Verificar que el incidente exista
  const incidente = await buscarIncidentePorId(incidenteId);
  if (!incidente) {
    throw new AppError(404, 'NOT_FOUND', `No se encontró el incidente #${incidenteId}`);
  }

  // 2. Prueba 7: bloquear descripción vacía ANTES de crear consulta y ANTES de llamar a n8n
  const descripcionLimpia = String(incidente.descripcion || '').trim();
  if (!descripcionLimpia) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'La descripción del incidente está vacía; no se ejecuta el flujo inteligente',
      [{ field: 'descripcion', message: 'La descripción no puede estar vacía' }],
    );
  }

  const preguntaExplicita =
    body.pregunta !== undefined && body.pregunta !== null ? String(body.pregunta).trim() : '';

  const preguntaRegistrada =
    preguntaExplicita || `${incidente.titulo}. ${descripcionLimpia}`;

  // 3. Registrar trazabilidad inicial en estado 'Pendiente'
  const consultaId = await crearConsultaPendiente(incidenteId, preguntaRegistrada);

  // 4. Invocar Flujo 2 en n8n con control de errores / timeout (Prueba 8)
  let rtaN8n;
  try {
    rtaN8n = await ragAssist({
      consulta_id: consultaId,
      incidente_id: incidente.id,
      titulo: incidente.titulo,
      descripcion: descripcionLimpia,
      pregunta: preguntaExplicita || '¿Qué pasos técnicos debo aplicar para resolver este incidente?',
      top_k: env.rag.topK,
      score_threshold: env.rag.scoreThreshold,
    });
  } catch (error) {
    await actualizarEstadoConsulta(consultaId, 'Error', error?.message || 'Fallo al invocar n8n');
    return obtenerConsultaCompletaPorId(consultaId);
  }

  // Si n8n devolvió estado de error controlado (p. ej. fallo simulado de embeddings en Prueba 8)
  if (!rtaN8n || rtaN8n.ok === false || rtaN8n.estado === 'Error') {
    const detalle =
      rtaN8n?.detalle_tecnico ||
      rtaN8n?.mensaje ||
      rtaN8n?.codigo_error ||
      'Error reportado por el flujo RAG';
    await actualizarEstadoConsulta(consultaId, 'Error', detalle);
    return obtenerConsultaCompletaPorId(consultaId);
  }

  // 5. Si Qdrant no superó el umbral o el LLM reconoció ausencia de info (Prueba 3)
  if (rtaN8n.estado === 'Sin resultados') {
    await actualizarEstadoConsulta(consultaId, 'Sin resultados', null);
    return obtenerConsultaCompletaPorId(consultaId);
  }

  // 6. Doble filtro de seguridad en MySQL (Prueba 6): solo artículos existentes, 'Activo' y verificado = 1
  const fuentesCrudas = Array.isArray(rtaN8n.fuentes) ? rtaN8n.fuentes : [];
  const idsCandidatos = fuentesCrudas.map((f) => Number(f.articulo_id ?? f.id));
  const mapaActivos = await filtrarArticulosActivosVerificados(idsCandidatos);

  const fuentesValidas = [];
  const vistos = new Set();
  for (const f of fuentesCrudas) {
    const artId = Number(f.articulo_id ?? f.id);
    if (mapaActivos.has(artId) && !vistos.has(artId)) {
      vistos.add(artId);
      fuentesValidas.push({
        articulo_id: artId,
        titulo: mapaActivos.get(artId),
        similitud: Number(f.score ?? f.similitud ?? 0),
      });
    }
  }

  const solucionSugerida = String(rtaN8n.solucion_sugerida || rtaN8n.respuesta || '').trim();
  const pasos = Array.isArray(rtaN8n.pasos)
    ? rtaN8n.pasos.map((p) => String(p).trim()).filter(Boolean)
    : [];

  // Si tras filtrar contra MySQL no queda ninguna fuente válida o no hay texto útil -> 'Sin resultados'
  if (
    fuentesValidas.length === 0 ||
    !solucionSugerida ||
    solucionSugerida === 'SIN_INFORMACION' ||
    solucionSugerida === 'INSUFICIENTE_EN_FUENTES'
  ) {
    await actualizarEstadoConsulta(consultaId, 'Sin resultados', null);
    return obtenerConsultaCompletaPorId(consultaId);
  }

  // 7. Persistir respuesta + fuentes + estado 'Respondida' dentro de una transacción ACID
  try {
    await conTransaccion(async (connection) => {
      await guardarRespuestaYFuentesTx(connection, {
        consultaId,
        solucionSugerida,
        pasos,
        fuentes: fuentesValidas,
      });
    });
  } catch (error) {
    await actualizarEstadoConsulta(
      consultaId,
      'Error',
      `Fallo al guardar respuesta RAG: ${error?.message || 'error SQL'}`,
    );
  }

  return obtenerConsultaCompletaPorId(consultaId);
}
