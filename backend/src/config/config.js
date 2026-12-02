// Autora: Evelyn Barrios
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const rutaRaiz = fileURLToPath(new URL('../../../.env', import.meta.url));
dotenv.config();
dotenv.config({ path: rutaRaiz });

const usarSsl = process.env.DB_SSL === 'true';
const certificadoCa = process.env.DB_CA ? process.env.DB_CA.replace(/\\n/g, '\n') : null;

let configuracionSsl;
if (usarSsl) {
  if (certificadoCa) {
    configuracionSsl = { ca: certificadoCa, rejectUnauthorized: true };
  } else {
    configuracionSsl = { rejectUnauthorized: false };
  }
}

const textoOrigenes =
  process.env.CORS_ORIGIN || 'http://localhost:8080,http://127.0.0.1:5500,http://localhost:5500';

export const config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: textoOrigenes
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean),

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3307,
    name: process.env.DB_NAME || 'gestion_incidentes_ti',
    user: process.env.DB_USER || 'incidentes_app',
    password: process.env.DB_PASSWORD || 'incidentes_local_123',
    ssl: configuracionSsl,
  },

  n8n: {
    baseUrl: (process.env.N8N_BASE_URL || 'http://localhost:5678').replace(/\/+$/, ''),
    webhookKbIndex: process.env.N8N_WEBHOOK_KB_INDEX || '/webhook/kb-index',
    webhookRag: process.env.N8N_WEBHOOK_RAG || '/webhook/rag-assist',
    secret: process.env.N8N_WEBHOOK_SECRET || 'secreto_local_cambiar_en_env',
    timeoutMs: Number(process.env.N8N_TIMEOUT_MS) || 30000,
  },

  rag: {
    topK: Number(process.env.RAG_TOP_K) || 5,
    scoreThreshold: Number(process.env.RAG_SCORE_THRESHOLD) || 0.67,
    // Gemini limita las peticiones de embeddings por minuto: se reindexa por lotes y con una pausa.
    loteReindexado: Number(process.env.RAG_LOTE_REINDEXADO) || 40,
    pausaReindexadoMs: process.env.RAG_PAUSA_REINDEXADO_MS !== undefined ? Number(process.env.RAG_PAUSA_REINDEXADO_MS) : 30000,
  },

  // Límites por IP cada 15 minutos. En un salón con un solo Wi-Fi todos comparten la misma IP.
  limites: {
    apiMax: Number(process.env.RATE_LIMIT_API_MAX) || 1000,
    loginMax: Number(process.env.RATE_LIMIT_LOGIN_MAX) || 30,
    asistenciaMax: Number(process.env.RATE_LIMIT_ASISTENCIA_MAX) || 60,
  },

  auth: {
    enabled: process.env.AUTH_ENABLED === 'true',
    jwtSecret: process.env.JWT_SECRET || 'clave_jwt_local_cambiar_en_env',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    cookieName: 'token',
    algoritmo: 'HS256',
  },
};

const SECRETO_JWT_POR_DEFECTO = 'clave_jwt_local_cambiar_en_env';

/**
 * Revisa la configuración antes de atender peticiones.
 * En producción, un JWT_SECRET ausente o el de ejemplo permitiría falsificar sesiones: se detiene el arranque.
 * AUTH_ENABLED=false (modo abierto) solo se avisa, porque es una opción explícita para demos.
 */
export function revisarConfiguracion(cfg = config, entorno = process.env) {
  const errores = [];
  const avisos = [];
  if (cfg.nodeEnv === 'production') {
    if (!entorno.JWT_SECRET || entorno.JWT_SECRET === SECRETO_JWT_POR_DEFECTO) {
      errores.push('JWT_SECRET es obligatorio en producción y no puede ser el valor de ejemplo.');
    }
    if (!cfg.auth.enabled) {
      avisos.push('AUTH_ENABLED no es "true": la API corre en modo abierto (todos actúan como ADMIN).');
    }
    if (cfg.corsOrigins.includes('*')) {
      avisos.push('CORS_ORIGIN="*" junto con cookies permite cualquier origen; usa la lista de dominios.');
    }
  }
  return { errores, avisos };
}
