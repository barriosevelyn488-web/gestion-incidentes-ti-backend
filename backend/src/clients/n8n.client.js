// [Evelyn · T18 · Cliente HTTP hacia webhooks de n8n con timeout y secreto compartido]
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Envía un POST autenticado a un webhook interno de n8n con control de timeout.
 */
export async function postWebhook(ruta, payload, timeoutPersonalizadoMs = env.n8n.timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutPersonalizadoMs);
  const url = `${env.n8n.baseUrl}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': env.n8n.secret,
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const texto = await res.text();
    let json = null;
    try {
      json = texto ? JSON.parse(texto) : {};
    } catch {
      throw new AppError(
        502,
        'UPSTREAM_ERROR',
        `Respuesta no JSON desde n8n (HTTP ${res.status})`,
      );
    }

    if (!res.ok) {
      throw new AppError(
        502,
        'UPSTREAM_ERROR',
        json?.mensaje || json?.error || `n8n respondió con estado HTTP ${res.status}`,
      );
    }

    return json;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error?.name === 'AbortError') {
      throw new AppError(
        502,
        'UPSTREAM_ERROR',
        `Tiempo de espera agotado (${timeoutPersonalizadoMs} ms) esperando respuesta de n8n`,
      );
    }
    throw new AppError(
      502,
      'UPSTREAM_ERROR',
      `No fue posible conectar con n8n: ${error?.message || 'error de red'}`,
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Envía un lote de artículos al Flujo 1 (indexación/eliminación en Qdrant).
 * Reutilizado por indexacion.service.js (Majo) y por POST /api/articulos/reindexar (Evelyn).
 */
export async function syncArticulos(articulos = []) {
  return postWebhook(env.n8n.webhookKbIndex, {
    operacion: 'sync',
    articulos,
  });
}

export async function syncArticulo(articulo) {
  return syncArticulos([articulo]);
}

/**
 * Envía una consulta al Flujo 2 (búsqueda semántica en Qdrant + generación RAG con Gemini).
 */
export async function ragAssist(payload) {
  return postWebhook(env.n8n.webhookRag, payload);
}
